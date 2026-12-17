import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateRaise,raiseDefaults,publicRaiseExamples,compareSpanishOffers,spanishRaiseSensitivity} from '../../app/es/guides/cuanto-aumento-sueldo-cambiar-trabajo/raiseModel.ts';
import {calculateSpanishGap,spanishGapDefaults,spanishGapPresets} from '../../app/es/guides/vale-la-pena-comprar-gap-para-mi-carro/gapCostModel.ts';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('Spanish raise compares public offers on equivalent bases, retains time and target arithmetic',()=>{
 const [a,b]=publicRaiseExamples.map(x=>x.draft);const c=compareSpanishOffers(a,b);
 assert.equal(c.first.horizonDifference,7200);assert.equal(c.second.horizonDifference,11600);assert.equal(c.delta,4400);assert.equal(c.timeDelta,-144);
 for(const change of [{currency:'MXN'},{basis:'net'},{current:'61000'},{years:'3'},{offer:''}])assert.equal(compareSpanishOffers(a,{...b,...change}),null);
 for(const h of [-2,0,2])for(const v of [0,15,40])for(const y of [0.25,2,10]){
  const r=calculateRaise({...raiseDefaults,hours:String(h),hourValue:String(v),years:String(y)}).result;
  near(r.breakEven,63400+48*h*v+2000/y);near(r.target,r.breakEven+3000);near(r.horizonDifference,(4600-48*h*v)*y-2000);
 }
});
test('Spanish raise sensitivity preserves original horizon and rejects malformed inputs',()=>{
 const rows=spanishRaiseSensitivity({...raiseDefaults,years:'2.5'});assert.deepEqual(rows.map(r=>r.years),[1,2,2.5,3,5,10]);
 for(const r of rows){near(r.breakEven,63400+2000/r.years);near(r.target,r.breakEven+3000);near(r.horizonDifference,4600*r.years-2000);}
 for(const change of [{current:'0x10'},{commute:''},{hours:'169'},{years:'0'}])assert.deepEqual(spanishRaiseSensitivity({...raiseDefaults,...change}),[]);
});
test('Spanish GAP preserves direct payout and independently verifies financed premium',()=>{
 const base=calculateSpanishGap(spanishGapDefaults);assert.equal(base.direct.exposure,5000);assert.equal(base.projection.currentGap,4500);
 for(const cost of [0,600,900])for(const apr of [0,4,8,25])for(const months of [1,12,66]){
  const d=calculateSpanishGap({...spanishGapDefaults,gapPrice:String(cost),apr:String(apr),remainingMonths:String(months)}).direct;
  const rate=apr/1200, payment=apr===0?cost/months:cost*rate/(1-(1+rate)**(-months));near(d.monthly,payment);near(d.total,payment*months);near(d.interest,Math.max(0,payment*months-cost));
 }
 const noGap=calculateSpanishGap(spanishGapPresets[1].draft);assert.equal(noGap.direct.exposure,0);assert.equal(noGap.projection.currentGap,0);
});
test('Spanish GAP keeps direct payout distinct from hypothetical settlement and validation',()=>{
 const a=calculateSpanishGap({...spanishGapDefaults,insurancePayout:'25000'});assert.equal(a.direct.exposure,9000);assert.equal(a.projection.shortfallWithoutGap,5000);assert.equal(a.projection.residualWithFullEligibleGap,500);
 assert.equal(calculateSpanishGap({...spanishGapDefaults,coversDeductible:'yes'}).projection.residualWithFullEligibleGap,0);
 for(const v of ['','-1','0','12.5','121']){const r=calculateSpanishGap({...spanishGapDefaults,remainingMonths:v});assert.equal(r.direct,null);assert.equal(r.projection,null);}
 assert.ok(calculateSpanishGap({...spanishGapDefaults,vehicleValue:''}).direct);assert.equal(calculateSpanishGap({...spanishGapDefaults,vehicleValue:''}).projection,null);
 assert.equal(calculateSpanishGap({...spanishGapDefaults,insurancePayout:'0x10'}).direct,null);
});

test('Spanish EXIF sample report retains diagnostic codes but not private evidence',async()=>{
 const {exifDemoFile}=await import('../../lib/utilities/exif-demo.ts');const {analyzeMetadata}=await import('../../lib/utilities/images.ts');const {createReport,serializeReport}=await import('../../lib/utilities/reports.ts');
 const r=await analyzeMetadata(exifDemoFile());assert.equal(r.summary.gpsObserved,true);const safe=createReport(r,'es',false,new Date(0)),full=createReport(r,'es',true,new Date(0));assert.equal(safe.locale,'es');assert.equal(safe.sensitiveDetailsIncluded,false);assert.ok(safe.diagnostics.some(d=>d.code==='META_LOCATION'));assert.ok(full.diagnostics.some(d=>d.evidence));for(const format of ['json','txt','csv'])assert.doesNotMatch(serializeReport(safe,format),/Example Artist|DEMO-SERIAL|12\.500000|-34\.500000/);
});
test('Spanish CSV malformed-width demo uses semicolons and keeps raw rows out of default reports',async()=>{
 const {preflightExample}=await import('../../lib/tool-ux-utilities.ts');const {analyzeCsv,CSV_DEFAULTS}=await import('../../lib/utilities/csv.ts');const {createReport,serializeReport}=await import('../../lib/utilities/reports.ts');const r=await analyzeCsv(preflightExample('csv',true,true),{...CSV_DEFAULTS,decimal:',',delimiter:';'});assert.equal(r.summary.delimiter,';');assert.equal(r.complete,true);assert.ok(r.diagnostics.some(d=>d.code==='CSV_WIDTH'));const safe=createReport(r,'es');assert.equal(safe.locale,'es');assert.equal(safe.details,undefined);for(const format of ['json','txt','csv'])assert.doesNotMatch(serializeReport(safe,format),/Luis|Ana|12,50/);
});
