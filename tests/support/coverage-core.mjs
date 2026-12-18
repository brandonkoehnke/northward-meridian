// Pure coverage accounting. Each expected scenario must actually pass; skipped,
// flaky, expected failures and interrupted scenarios cannot satisfy the gate.
export function buildCoverage({guides,inventory,selected,runStatus,requireFull}) {
  const published=guides.filter(g=>g.published), tools=published.filter(g=>g.tool);
  function row(slug,prefix) {
    const title=`${prefix} ${slug}`;
    const all=inventory.filter(t=>t.title===title);
    const run=selected.filter(t=>t.title===title);
    const passed=run.filter(t=>t.status==='passed').length;
    const failed=run.filter(t=>t.status==='failed').length;
    const implemented=all.length>0;
    const complete=implemented&&run.length===all.length&&passed===all.length;
    const status=!implemented?'not-implemented':!run.length?'not-selected':failed?'failed':complete?'passed':passed===0&&run.every(t=>t.status==='skipped')?'skipped':'incomplete';
    return {slug,implemented,selected:run.length>0,passed:complete,status,scenarios:all.length,selectedScenarios:run.length,passedScenarios:passed};
  }
  const guidesDetail=published.map(g=>row(g.slug,'structure'));
  const toolsDetail=tools.map(g=>row(g.slug,'functional'));
  const count=(rows,key)=>rows.filter(r=>r[key]).length;
  const structuralPassed=count(guidesDetail,'passed'), functionalPassed=count(toolsDetail,'passed');
  const requiredSiteTests=['directory inventory and filtering','sitemap and unique guide metadata','sitemap registry parity and unique declared metadata',
    'growth analytics: first interaction, result, clipboard success and related navigation',
    'growth analytics: invalid inputs and reset do not create result events',
    'growth analytics: local file inputs send only registered public metadata',
    'growth analytics: Spanish shared model uses the Spanish registry identity',
    'growth navigation: USPS status links, editorial method notes and locale coverage',
    'growth2: photo date measurement and stale results',
    'growth2: archive inventory measurement and partial scans',
    'growth2: Takeout matching measurement and safe export event',
    'growth2: Takeout deletion guidance and clipboard outcome',
    'growth2 cross: folder comparison measurement and cancellation',
    'growth2 cross: duplicate scan measurement and download',
    'growth2 cross: checksum measurement and clipboard outcome',
    'growth2: USPS pickup measurement and fixed payload',
    'growth2 cross: analytics transport privacy and route lifecycle',
    'growth2: opt-out and provider failure isolation',
    'growth2: homepage shortcuts and language navigation',
    'growth2 cross: task filters compose and clear at mobile width',
    'growth2: English guide and tool directory exact membership',
    'growth2: Spanish guide and tool directory exact membership',
    'growth2 cross: EXIF synthetic example English and Spanish',
    'growth2: distribution samples and canonical tool links',
    'growth2: curated related workflows preserve priority links',
    'growth2 cross: consent choice UI persistence and language',
    'growth2 cross: consent gate no tag before acceptance and withdrawal'];
  const siteChecks=requiredSiteTests.map(title=>{const all=inventory.filter(t=>t.title===title), run=selected.filter(t=>t.title===title);return {title,implemented:all.length===1,selected:run.length===1,passed:all.length===1&&run.length===1&&run[0].status==='passed'};});
  const unregistered=inventory.filter(t=>t.title.startsWith('functional ')&&!tools.some(g=>t.title===`functional ${g.slug}`));
  const reasons=[];
  if(structuralPassed!==published.length) reasons.push(`${published.length-structuralPassed} guide(s) lack complete passing structural tests`);
  if(functionalPassed!==tools.length) reasons.push(`${tools.length-functionalPassed} tool(s) lack complete passing functional tests`);
  if(siteChecks.some(t=>!t.passed)) reasons.push('Required site-wide checks not all passed');
  if(unregistered.length) reasons.push('Unregistered functional test slug(s)');
  if(runStatus!=='passed') reasons.push(`Browser run status: ${runStatus}`);
  return {guides:published.length,tools:tools.length,structuralImplemented:count(guidesDetail,'implemented'),structuralSelected:count(guidesDetail,'selected'),structuralPassed,functionalImplemented:count(toolsDetail,'implemented'),functionalSelected:count(toolsDetail,'selected'),functionalPassed,runStatus,releaseGate:{required:requireFull,passed:requireFull?reasons.length===0:null,reasons},guidesDetail,toolsDetail,siteChecks,unregistered};
}
