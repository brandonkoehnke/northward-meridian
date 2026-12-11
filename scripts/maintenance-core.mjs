/** Internal, read-only maintenance validation. No public date changes or source requests. */
export const REVIEW_INTERVALS = Object.freeze({critical:60,high:90,moderate:180,evergreen:365});
const DAY = 86400000;
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const time=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===value;
}
const dayNumber = value => Date.parse(value+'T00:00:00Z')/DAY;
const addDays = (value,n) => new Date((dayNumber(value)+n)*DAY).toISOString().slice(0,10);
function validSource(value) {
  if (!text(value)) return false;
  try {const u=new URL(value);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password&&Boolean(u.hostname);}
  catch {return false;}
}
export function validateLedger(ledger, registry, asOf) {
  const errors=[];
  if (!validDate(asOf)) return ['Invalid as-of date; expected a UTC calendar date (YYYY-MM-DD).'];
  if (!object(ledger)||ledger.schemaVersion!==1||!Array.isArray(ledger.guides)) return ['Invalid ledger schema.'];
  if (!object(ledger.intervalsDays)||Object.keys(ledger.intervalsDays).length!==4||Object.entries(REVIEW_INTERVALS).some(([tier,interval])=>ledger.intervalsDays[tier]!==interval)) errors.push('Review intervals differ from schema v1.');
  const published=registry.filter(g=>g.published), expected=new Map(published.map(g=>[g.slug,g]));
  const slugs=new Set(),hrefs=new Set();
  for (const [index,row] of ledger.guides.entries()) {
    const prefix=`row ${index+1}`;
    if (!object(row)||!text(row.slug)) {errors.push(`${prefix}: missing slug`);continue;}
    const g=expected.get(row.slug), label=row.slug;
    if (slugs.has(row.slug)) errors.push(`${label}: duplicate slug`);
    slugs.add(row.slug);
    if (!g||g.href!==row.href||g.locale!==row.locale) errors.push(`${label}: published route/locale mismatch`);
    if (hrefs.has(row.href)) errors.push(`${label}: duplicate href`);
    hrefs.add(row.href);
    if (typeof row.tier!=='string'||!Object.hasOwn(REVIEW_INTERVALS,row.tier)||!text(row.riskReason)) errors.push(`${label}: invalid risk tier/reason`);
    if (!Array.isArray(row.reviews)) {errors.push(`${label}: missing reviews array`);continue;}
    let previous='';
    for (const [i,review] of row.reviews.entries()) {
      const rlabel=`${label} review ${i+1}`;
      if (!object(review)) {errors.push(`${rlabel}: invalid record`);continue;}
      if (!validDate(review.reviewedOn)||review.reviewedOn>asOf||review.reviewedOn<previous) errors.push(`${rlabel}: invalid, future or out-of-order review date`);
      previous=review.reviewedOn;
      if (!text(review.reviewer)||!['full','partial'].includes(review.scope)||!Array.isArray(review.claims)||!review.claims.length) {errors.push(`${rlabel}: missing reviewer, scope or claims`);continue;}
      const topics=new Set();
      for (const [j,claim] of review.claims.entries()) {
        const clabel=`${rlabel} claim ${j+1}`;
        if (!object(claim)||!text(claim.topic)||!text(claim.note)||!['confirmed','corrected','needs-follow-up'].includes(claim.finding)||!Array.isArray(claim.sourceUrls)||!claim.sourceUrls.length||claim.sourceUrls.some(u=>!validSource(u))) {errors.push(`${clabel}: invalid claim, finding, note or source URL(s)`);continue;}
        if (topics.has(claim.topic)) errors.push(`${clabel}: duplicate topic within review`);
        topics.add(claim.topic);
        if (claim.finding==='corrected'&&!text(claim.correctionRef)) errors.push(`${clabel}: correction reference required`);
      }
    }
  }
  for(const g of published) if(!slugs.has(g.slug)) errors.push(`Missing maintenance record: ${g.slug}`);
  return errors;
}
export function maintenanceReport(ledger, registry, asOf) {
  const errors=validateLedger(ledger,registry,asOf);
  if(errors.length) throw new Error(errors.join('\n'));
  const tierOrder=Object.keys(REVIEW_INTERVALS);
  const statusOrder=['follow-up due','unreviewed','overdue','due soon','current'];
  const rows=ledger.guides.map(row=>{
    let completedReviewDate=null;
    const open=new Map();
    for(const record of row.reviews) {
      if(record.scope==='full'&&record.claims.every(c=>c.finding!=='needs-follow-up')) {
        // A later complete consequential-claim review supersedes older unresolved records.
        completedReviewDate=record.reviewedOn;open.clear();
      }
      for(const claim of record.claims) {
        if(claim.finding==='needs-follow-up') open.set(claim.topic,{topic:claim.topic,reviewedOn:record.reviewedOn,note:claim.note});
        else if(open.has(claim.topic)) open.delete(claim.topic); // explicit later claim review
      }
    }
    const nextDue=completedReviewDate?addDays(completedReviewDate,REVIEW_INTERVALS[row.tier]):null;
    const daysUntilDue=nextDue===null?null:dayNumber(nextDue)-dayNumber(asOf);
    const status=open.size?'follow-up due':!completedReviewDate?'unreviewed':daysUntilDue<=0?'overdue':daysUntilDue<=14?'due soon':'current';
    return {slug:row.slug,href:row.href,locale:row.locale,tier:row.tier,status,completedReviewDate,nextDue,daysUntilDue,followUps:[...open.values()]};
  });
  // Unresolved findings first; then risk, then due date. Planning queue, not a factual certification.
  rows.sort((a,b)=>Number(b.status==='follow-up due')-Number(a.status==='follow-up due')||tierOrder.indexOf(a.tier)-tierOrder.indexOf(b.tier)||statusOrder.indexOf(a.status)-statusOrder.indexOf(b.status)||(a.daysUntilDue??-Infinity)-(b.daysUntilDue??-Infinity)||a.slug.localeCompare(b.slug));
  const byTier=Object.fromEntries(tierOrder.map(t=>[t,rows.filter(r=>r.tier===t).length]));
  const byStatus=Object.fromEntries(statusOrder.map(t=>[t,rows.filter(r=>r.status===t).length]));
  return {asOf,total:rows.length,byTier,byStatus,rows};
}
