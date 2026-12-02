import { test } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
const selected=(process.env.NM_SCREENSHOT_SLUGS??'').split(',').filter(Boolean);
for(const g of guides.filter(g=>g.published)) test(`screenshots ${g.slug}`,async({page})=>{
  test.skip(process.env.NM_SCREENSHOTS !== '1','Enable with npm run qa:screenshots');
  test.skip(selected.length>0&&!selected.includes(g.slug),'Not selected for screenshot capture');
  for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
    await page.setViewportSize({width,height}); await page.goto(g.href); await page.evaluate(()=>document.fonts.ready); await page.screenshot({path:`qa-reports/screenshots/${name}/${g.slug}.png`,fullPage:true,animations:'disabled'});
  }
});
