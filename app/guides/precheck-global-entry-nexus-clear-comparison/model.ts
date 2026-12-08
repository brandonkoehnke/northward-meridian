// Quote-driven comparison, not program eligibility adjudication. Prices are editable examples.
// Source review: 2026-12-08. PreCheck example is IDEMIA new enrollment / online renewal.
export const feeExamples={verified:'2026-12-08',preNew:79.75,preRenew:58.75,global:120,nexus:120,clearPrimary:219,clearAdditional:125} as const;
export type Gov='none'|'pre'|'global'|'nexus';
export type Confirm='yes'|'no'|'unknown';
export type Inputs={
 adults:string;children:string;preEligible:Confirm;globalEligible:Confirm;nexusEligible:Confirm;nexusPre:Confirm;clearEligible:Confirm;guardianWaiver:Confirm;teenEnroll:'yes'|'no';teenIndicator:string;
 existingGov:Gov;govMonths:string;existingClearMonths:string;existingMinors:'yes'|'no';
 preFee:string;preRenew:string;globalFee:string;nexusFee:string;clearFee:string;clearAdd:string;
 govCredit:string;creditMonths:string;creditInterval:string;creditFor:'none'|'pre'|'preGlobal'|'global'|'nexus'|'all';clearCredit:string;clearCreditMonths:string;
 preTravel:string;globalTravel:string;nexusTravel:string;preHours:string;globalHours:string;nexusHours:string;
 departures:string;clearDepartures:string;arrivals:string;canadaAir:string;land:string;preMinutes:string;globalMinutes:string;canadaMinutes:string;landMinutes:string;clearOnlyMinutes:string;clearExtraMinutes:string;timeValue:string;
};
export const defaults:Inputs={adults:'2',children:'10, 15',preEligible:'yes',globalEligible:'yes',nexusEligible:'yes',nexusPre:'yes',clearEligible:'yes',guardianWaiver:'yes',teenEnroll:'no',teenIndicator:'75',existingGov:'none',govMonths:'0',existingClearMonths:'0',existingMinors:'no',preFee:String(feeExamples.preNew),preRenew:String(feeExamples.preRenew),globalFee:String(feeExamples.global),nexusFee:String(feeExamples.nexus),clearFee:String(feeExamples.clearPrimary),clearAdd:String(feeExamples.clearAdditional),govCredit:'120',creditMonths:'0',creditInterval:'48',creditFor:'preGlobal',clearCredit:'0',clearCreditMonths:'0',preTravel:'0',globalTravel:'50',nexusTravel:'100',preHours:'1',globalHours:'3',nexusHours:'5',departures:'8',clearDepartures:'4',arrivals:'2',canadaAir:'0',land:'2',preMinutes:'15',globalMinutes:'20',canadaMinutes:'15',landMinutes:'20',clearOnlyMinutes:'10',clearExtraMinutes:'5',timeValue:'0'};
export type Plan={id:string;gov:Gov;clear:boolean;screen:'confirmed'|'verify'|'unavailable';fees:number;credits:number;travel:number;cost:number;annual:number;uses:number;hours:number;enrollmentHours:number;netHours:number;deltaCost:number;deltaHours:number;costPerUse:number|null;incrementalCostPerHour:number|null;netValue:number|null};
const nums=['adults','teenIndicator','govMonths','existingClearMonths','preFee','preRenew','globalFee','nexusFee','clearFee','clearAdd','govCredit','creditMonths','creditInterval','clearCredit','clearCreditMonths','preTravel','globalTravel','nexusTravel','preHours','globalHours','nexusHours','departures','clearDepartures','arrivals','canadaAir','land','preMinutes','globalMinutes','canadaMinutes','landMinutes','clearOnlyMinutes','clearExtraMinutes','timeValue'] as const;
const integer=['adults','govMonths','existingClearMonths','creditMonths','creditInterval','clearCreditMonths'];
const number=(s:string)=>/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s.trim())?Number(s):NaN;
const fail=(error:string):{error:string;result?:never}=>({error});
const confirm=(v:string)=>['yes','no','unknown'].includes(v);
const govs:Gov[]=['none','pre','global','nexus'];
function parseAges(value:string){if(!value.trim())return [];if(!/^\s*\d{1,2}(?:\s*,\s*\d{1,2})*\s*$/.test(value))return null;const a=value.split(',').map(x=>Number(x.trim()));return a.length<=12&&a.every(x=>Number.isInteger(x)&&x>=0&&x<18)?a:null;}
export function calculate(input:Inputs){
 const n=Object.fromEntries(nums.map(k=>[k,number(input[k])])) as Record<typeof nums[number],number>;
 if(nums.some(k=>!Number.isFinite(n[k])||n[k]<0||n[k]>1e6||(integer.includes(k)&&!Number.isInteger(n[k]))))return fail('number');
 const ages=parseAges(input.children);if(!ages||n.adults<1||n.adults>12||n.teenIndicator>100||n.govMonths>60||n.existingClearMonths>12||n.creditMonths>60||n.clearCreditMonths>60||n.creditInterval<1||n.creditInterval>120||n.clearDepartures>n.departures||n.preMinutes>240||n.globalMinutes>240||n.canadaMinutes>240||n.landMinutes>240||n.clearOnlyMinutes>240||n.clearExtraMinutes>240||[n.departures,n.arrivals,n.canadaAir,n.land].some(x=>x>1000))return fail('range');
 if(!govs.includes(input.existingGov)||(input.existingGov==='none'&&n.govMonths!==0)||![input.preEligible,input.globalEligible,input.nexusEligible,input.nexusPre,input.clearEligible,input.guardianWaiver].every(confirm)||!['yes','no'].includes(input.teenEnroll)||!['yes','no'].includes(input.existingMinors)||!['none','pre','preGlobal','global','nexus','all'].includes(input.creditFor))return fail('option');
 const children=ages;const adultCount=(month:number)=>n.adults+children.filter(age=>age+Math.floor(month/12)>=18).length;
 const ageAt=(age:number,month:number)=>age+Math.floor(month/12);
 const preCount=(month:number)=>adultCount(month)+(input.teenEnroll==='yes'?children.filter(a=>ageAt(a,month)>=13&&ageAt(a,month)<18).length:0);
 const familyFee=(adults:number)=>Math.ceil(adults/4)*n.clearFee+(adults-Math.ceil(adults/4))*n.clearAdd;
 const creditMatches=(g:Gov)=>g!=='none'&&(input.creditFor==='all'||input.creditFor===g||input.creditFor==='preGlobal'&&(g==='pre'||g==='global'));
 const eligible=(g:Gov):Confirm=>g==='none'?'yes':g==='pre'?input.preEligible:g==='global'?input.globalEligible:input.nexusEligible;
 const plans:Plan[]=[];
 for(const target of govs)for(const addClear of [false,true]){
   const id=target+(addClear?'-clear':'');
   const relevant=[eligible(target),...(addClear?[input.clearEligible]:[])];
   const screen:Plan['screen']=relevant.includes('no')?'unavailable':relevant.includes('unknown')||(target==='nexus'&&input.nexusPre==='unknown')||((target==='global'||target==='nexus')&&children.length>0&&input.guardianWaiver==='unknown')?'verify':'confirmed';
   let fees=0,credits=0,travel=0,enrollmentHours=0,uses=0,hours=0;
   let gCreditLeft=0,cCreditLeft=0,previousGovCount=0,previousClearCount=0;
   let currentGov:Gov='none';
   let currentClear=false;
   // Credit pool is household total per availability interval; unused amount expires at the next refresh.
   const spendGov=(fee:number,g:Gov)=>{fees+=fee;if(creditMatches(g)){const used=Math.min(fee,gCreditLeft);credits+=used;gCreditLeft-=used;}};
   const spendClear=(fee:number)=>{fees+=fee;const used=Math.min(fee,cCreditLeft);credits+=used;cCreditLeft-=used;};
   const enrollCost=(g:Gov)=>{travel+=g==='pre'?n.preTravel:g==='global'?n.globalTravel:g==='nexus'?n.nexusTravel:0;enrollmentHours+=g==='pre'?n.preHours:g==='global'?n.globalHours:g==='nexus'?n.nexusHours:0;};
   for(let month=0;month<60;month++){
     if(month>=n.creditMonths&&(month-n.creditMonths)%n.creditInterval===0)gCreditLeft=n.govCredit;
     if(month>=n.clearCreditMonths&&(month-n.clearCreditMonths)%12===0)cCreditLeft=n.clearCredit;
     const usingExisting=month<n.govMonths&&input.existingGov!=='none';
     currentGov=usingExisting?input.existingGov:target;
     if(!usingExisting&&target!=='none'){
       if(month===n.govMonths){
         const adults=adultCount(month),minors=n.adults+children.length-adults;
         const count=target==='pre'?preCount(month):n.adults+children.length;
         const renewal=target===input.existingGov&&n.govMonths>0;
         const fee=target==='pre'?(renewal?Math.min(n.adults,count)*n.preRenew+Math.max(0,count-n.adults)*n.preFee:count*n.preFee):((input.guardianWaiver==='yes'?adults:adults+minors)*(target==='global'?n.globalFee:n.nexusFee));
         spendGov(fee,target);enrollCost(target);previousGovCount=count;
       }else if(target==='pre'){
         const count=preCount(month);if(count>previousGovCount){spendGov((count-previousGovCount)*n.preFee,target);enrollCost(target);}
         previousGovCount=count;
       }
     }
     const usingClear=month<n.existingClearMonths;
     currentClear=usingClear||addClear;
     if(!usingClear&&addClear){
       const count=adultCount(month);
       if((month-n.existingClearMonths)%12===0){spendClear(familyFee(count));previousClearCount=count;}
       else if(count>previousClearCount){spendClear(familyFee(count)-familyFee(previousClearCount));previousClearCount=count;}
     }
     // Existing coverage is credited only for the household whose coverage the user confirms.
     const minorsNow=children.filter(a=>ageAt(a,month)<18);
     const agedAdults=adultCount(month)>n.adults;
     const existingFull=!usingExisting||input.existingMinors==='yes'||children.length===0;
     const preBenefit=currentGov==='pre'||currentGov==='global'||currentGov==='nexus'&&input.nexusPre==='yes';
     // A group trip is counted once; no assumption of independent per-person queues.
     let preFraction=preBenefit?1:0;
     if(usingExisting&&agedAdults&&(currentGov==='pre'||!existingFull))preFraction=0;
     if(currentGov==='pre'||usingExisting&&!existingFull){
       const teens=minorsNow.some(a=>ageAt(a,month)>=13);
       if(teens&&(usingExisting||input.teenEnroll==='no'))preFraction*=n.teenIndicator/100;
     }
     if(currentGov==='nexus'&&input.nexusPre!=='yes')preFraction=0;
     const pUses=n.departures/12*preFraction;
     const clearUses=currentClear&&!(usingClear&&agedAdults)?n.clearDepartures/12:0;
     // CLEAR+ minutes are marginal on trips already using PreCheck; do not count both as full stand-alone savings.
     const clearTime=clearUses*(preFraction*n.clearExtraMinutes+(1-preFraction)*n.clearOnlyMinutes);
     const international=(currentGov==='global'||currentGov==='nexus')&&existingFull?n.arrivals/12:0;
     const ca=currentGov==='nexus'&&existingFull?n.canadaAir/12:0,landUses=currentGov==='nexus'&&existingFull?n.land/12:0;
     // Security screening and customs are different events. CLEAR+ and PreCheck at the same screening count once.
     uses+=pUses+clearUses*(1-preFraction)+international+ca+landUses;
     hours+=(pUses*n.preMinutes+clearTime+international*n.globalMinutes+ca*n.canadaMinutes+landUses*n.landMinutes)/60;
   }
   const cost=fees-credits+travel;
   plans.push({id,gov:target,clear:addClear,screen,fees,credits,travel,cost,annual:cost/5,uses,hours,enrollmentHours,netHours:hours-enrollmentHours,deltaCost:0,deltaHours:0,costPerUse:uses>0?cost/uses:null,incrementalCostPerHour:null,netValue:null});
 }
 const base=plans[0];
 for(const p of plans){p.deltaCost=p.cost-base.cost;p.deltaHours=p.netHours-base.netHours;p.incrementalCostPerHour=p.deltaHours>1e-9?p.deltaCost/p.deltaHours:null;p.netValue=n.timeValue>0?p.deltaHours*n.timeValue-p.deltaCost:null;}
 return {result:{plans,household:n.adults+children.length}};
}
