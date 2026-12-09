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
  const requiredSiteTests=['directory inventory and filtering','sitemap and unique guide metadata',
    'growth analytics: first interaction, result, clipboard success and related navigation',
    'growth analytics: invalid inputs and reset do not create result events',
    'growth analytics: local file inputs send only registered public metadata',
    'growth analytics: Spanish shared model uses the Spanish registry identity',
    'growth navigation: USPS status links, editorial method notes and locale coverage'];
  const siteChecks=requiredSiteTests.map(title=>({title,passed:selected.some(t=>t.title===title)&&selected.filter(t=>t.title===title).every(t=>t.status==='passed')}));
  const unregistered=inventory.filter(t=>t.title.startsWith('functional ')&&!tools.some(g=>t.title===`functional ${g.slug}`));
  const reasons=[];
  if(structuralPassed!==published.length) reasons.push(`${published.length-structuralPassed} guide(s) lack complete passing structural tests`);
  if(functionalPassed!==tools.length) reasons.push(`${tools.length-functionalPassed} tool(s) lack complete passing functional tests`);
  if(siteChecks.some(t=>!t.passed)) reasons.push('Required site-wide checks not all passed');
  if(unregistered.length) reasons.push('Unregistered functional test slug(s)');
  if(runStatus!=='passed') reasons.push(`Browser run status: ${runStatus}`);
  return {guides:published.length,tools:tools.length,structuralImplemented:count(guidesDetail,'implemented'),structuralSelected:count(guidesDetail,'selected'),structuralPassed,functionalImplemented:count(toolsDetail,'implemented'),functionalSelected:count(toolsDetail,'selected'),functionalPassed,runStatus,releaseGate:{required:requireFull,passed:requireFull?reasons.length===0:null,reasons},guidesDetail,toolsDetail,siteChecks,unregistered};
}
