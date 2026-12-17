import test from 'node:test';import assert from 'node:assert/strict';
import {i2cDetails,ledDetails,uartDetails,upsDetails,photoTarget,opAmpGeometry} from '../../lib/tool-ux-technical.ts';
import {defaults as i2c} from '../../app/guides/i2c-pull-up-resistor-range-checker/model.ts';
import {defaults as led} from '../../app/guides/led-series-resistor-tolerance-check/model.ts';
import {defaults as uart} from '../../app/guides/uart-baud-rate-clock-tolerance-checker/model.ts';
import {defaults as ups} from '../../app/guides/ups-watts-va-capacity-check/model.ts';
import {PHOTO_DEFAULTS,planPhoto} from '../../lib/utilities/photo.ts';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=1e-8*Math.max(1,Math.abs(expected)),`${actual} != ${expected}`);
test('I2C parallel tolerance candidate windows and capacitance inverse',()=>{
 for(const cap of [50,100,200,400])for(const r2 of [0,2200,4700])for(const tol of [0,5,10]){
 const d=i2cDetails({...i2c,cap:String(cap),r2:String(r2),tol1:String(tol)});assert.ok(d);near(d.capCeiling,300e3/(.8473*d.r.high));
 for(const {n,result:r} of d.rows){const eq=(a,b)=>b?a*b/(a+b):a;const low=eq(n*(1-tol/100),r2*.95),high=eq(n*(1+tol/100),r2*1.05);near(r.low,low);near(r.high,high);near(r.riseWorst,.8473*high*cap/1000);near(r.sinkWorst,2900/low);}
 }
 assert.equal(i2cDetails({...i2c,vol:'3.3'}),null);assert.equal(i2cDetails({...i2c,cap:'1000'}).r.status,'No feasible effective resistance interval');near(i2cDetails(i2c).capCeiling,225.02112997328084);
});
test('LED candidate screens enforce both worst-case current and power',()=>{
 for(const supply of [3,5.25,12])for(const tol of [0,5,20])for(const power of [.025,.05,.125,.5]){
 const d=ledDetails({...led,vsMin:'2.5',vsMax:String(supply),tol:String(tol),power:String(power)});const drop=supply-1.8;near(d.floor,Math.max(drop/.02,drop**2/power)/(1-tol/100));
 for(const {n,result:r} of d.rows){near(r.iMax,1000*drop/(n*(1-tol/100)));near(r.pMax,drop**2/(n*(1-tol/100)));assert.equal(r.status==='Entered current or power limit exceeded',r.iMax>20+1e-9||r.pMax>power+1e-9);}
 }
 near(ledDetails({...led,power:'0.05'}).floor,250.578947368421);assert.equal(ledDetails({...led,vsMax:'1'}),null);
});
test('UART sensitivity preserves asymmetric endpoint ratio bounds',()=>{
 for(const div of [100,104,108])for(const rxTol of [0,.5,2,5]){
 const d=uartDetails({...uart,txDiv:String(div),rxTol:String(rxTol)});for(const {n,result:r} of d.rows){near(r.low,100*(104/div*(100-n)/(100+rxTol)-1));near(r.high,100*(104/div*(100+n)/(100-rxTol)-1));near(r.drift,9.5*Math.max(Math.abs(r.low),Math.abs(r.high))/100);}}
 assert.equal(uartDetails({...uart,txClock:'0'}),null);assert.equal(uartDetails(uart).rows.find(x=>x.n===2).result.status,'Outside at least one entered receiver mismatch limit');
});
test('UPS independent remaining ratings and additional load with margin',()=>{
 for(const w of [0,100,400,600])for(const pf of [.2,.5,1])for(const margin of [0,20,50]){
 const d=upsDetails({...ups,w2:String(w),pf2:String(pf),headroom:String(margin)});near(d.w,600-400-w);near(d.va,1000-500-w/pf);near(d.additional,Math.max(0,Math.min(600-400-w,(1000-500-w/pf)*pf)));near(d.additionalWithMargin,Math.max(0,Math.min(600/(1+margin/100)-400-w,(1000/(1+margin/100)-500-w/pf)*pf)));}
 const d=upsDetails(ups);near(d.additional,100);near(d.additionalWithMargin,0);assert.equal(upsDetails({...ups,ratingVA:'600'}).withinMargin,false);assert.equal(upsDetails({...ups,pf1:'0'}),null);
});
test('photo reverse scale holds aspect and returns the requested density in both units and fit modes',()=>{
 for(const unit of ['in','cm'])for(const mode of ['crop','border'])for(const targetPpi of [150,300,600])for(const printWidth of [8,10,12]){
 const o={...PHOTO_DEFAULTS,unit,mode,targetPpi,printWidth},d=photoTarget(o);near(d.width/d.height,o.printWidth/o.printHeight);near(Number(planPhoto({...o,printWidth:d.width,printHeight:d.height}).summary.ppi),targetPpi);}
 near(photoTarget(PHOTO_DEFAULTS).width,50/3);near(photoTarget(PHOTO_DEFAULTS).height,40/3);assert.throws(()=>photoTarget({...PHOTO_DEFAULTS,pixelWidth:0}));
});
test('op amp geometric clearances and ideal gain do not imply device headroom',()=>{
 const d=opAmpGeometry(15,-15,1,2,1,2,1);assert.deepEqual(d,{supply:30,idealLow:1,idealHigh:2,inputLower:16,inputUpper:13,outputLower:16,outputUpper:13});
 const n=opAmpGeometry(5,0,1,2,2,6,3);near(n.idealLow,3);near(n.idealHigh,6);near(n.outputUpper,-1);
 assert.equal(opAmpGeometry(0,0,1,2,1,2,1),null);assert.equal(opAmpGeometry(5,0,2,1,1,2,1),null);assert.equal(opAmpGeometry(5,0,1,2,1,2,.5),null);assert.equal(opAmpGeometry(1e308,-1e308,1,2,1,2,2),null);
});
