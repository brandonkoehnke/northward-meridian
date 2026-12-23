import {num,select,when,m,define,requireThat} from "../../../lib/foundations2/math.ts";
export {formatMetric,visibleField,fmt,type Inputs,type Field,type Result} from "../../../lib/foundations2/math.ts";
export const fields=[select('mode','Calculate','rate',[['rate','Annualized return'],['end','Ending value'],['years','Elapsed years']]),num('start','Starting value',1000,1e-6,1e12,{unit:'USD'}),num('end','Ending value',1210,0,1e12,{unit:'USD',when:when('mode','rate','years')}),num('years','Elapsed years',2,1e-6,200,{when:when('mode','rate','end')}),num('rate','Annualized return',10,-100,10000,{unit:'%',when:when('mode','end','years')})];
export const {defaults,calculate}=define(fields,(n,i)=>{
 let end=n.end,years=n.years,rate=n.rate/100;
 const logRatio=(v:number)=>Math.abs(v-n.start)<n.start/2?Math.log1p((v-n.start)/n.start):Math.log(v)-Math.log(n.start);
 if(i.mode==='rate'){rate=end===0?-1:Math.expm1(logRatio(end)/years);}
 else if(i.mode==='end'){end=rate===-1?0:n.start*Math.exp(years*Math.log1p(rate));requireThat(end!==0||rate===-1,'Ending value underflows the supported range.');}
 else {requireThat(end>0&&rate>-1&&rate!==0&&end!==n.start,'Elapsed years are not uniquely positive for these inputs.');years=logRatio(end)/Math.log1p(rate);requireThat(years>0&&years<=200,'No positive elapsed time within the supported range.');}
 return {metrics:[m('Annualized return',rate*100,'%'),m('Total return',(end/n.start-1)*100,'%'),m('Ending value',end,'USD'),m('Elapsed years',years,'years')],note:'Endpoint-only compound equivalent; external deposits, withdrawals, distributions not included in ending value and volatility are not measured.'};
});
