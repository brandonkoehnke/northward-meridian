import { amortizeLevelTerm } from '../../../lib/finance/fixed-term.ts';
import { levelPayment } from '../../../lib/finance/amortization.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS, modelAmount } from '../../../lib/finance/common.ts';
import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';

export type MortgageDraft = { mode: 'purchase' | 'balance'; price: string; down: string; balance: string; annualRate: string; term: string; annualTax: string; annualInsurance: string; pmi: string; hoa: string; reserve: string; pmiMonths: string; extra: string; horizon: string; upfront: string; taxGrowth: string; insuranceGrowth: string; hoaGrowth: string; reserveGrowth: string };
export const mortgageDefaults: MortgageDraft = { mode:'purchase', price:'300000', down:'60000', balance:'240000', annualRate:'6', term:'360', annualTax:'3600', annualInsurance:'1200', pmi:'75', hoa:'50', reserve:'0', pmiMonths:'360', extra:'0', horizon:'360', upfront:'0', taxGrowth:'0', insuranceGrowth:'0', hoaGrowth:'0', reserveGrowth:'0' };
export const mortgagePresets: readonly {id:string;label:string;description:string;draft:MortgageDraft}[] = [
 {id:'mortgage-payment-v1',label:'Monthly housing payment',description:'$300,000 purchase, $60,000 down, 6% note rate and entered ownership costs. PMI is illustrative, not an eligibility decision.',draft:mortgageDefaults},
 {id:'mortgage-ownership-v1',label:'Extra principal and rising costs',description:'$120,000 remaining loan, 6%, ten years, $200 extra; manual PMI stop, reserves and yearly expense changes.',draft:{...mortgageDefaults,mode:'balance',balance:'120000',term:'120',horizon:'144',extra:'200',pmiMonths:'24',reserve:'150',taxGrowth:'3',insuranceGrowth:'5',hoaGrowth:'2',reserveGrowth:'3',upfront:'1000'}},
 {id:'cash-home-v1',label:'Cash purchase',description:'$300,000 purchase paid in cash; taxes, insurance, HOA and reserve continue.',draft:{...mortgageDefaults,down:'300000',pmi:'0',reserve:'150',horizon:'12',upfront:'3000'}},
];
export type MortgageRow = {month:number; regular:number; extra:number; interest:number; principal:number; tax:number; insurance:number; pmi:number; hoa:number; reserve:number; expense:number; outflow:number; required:number; balance:number};
export type MortgageTotals = Omit<MortgageRow,'month'|'balance'>;
const totalKeys = ['regular','extra','interest','principal','tax','insurance','pmi','hoa','reserve','expense','outflow','required'] as const;
function totals(rows:readonly MortgageRow[]):MortgageTotals {
 const result = Object.fromEntries(totalKeys.map(key=>[key,modelAmount(rows.reduce((sum,row)=>sum+row[key],0))])) as MortgageTotals;
 return result;
}
export type MortgageResult = {draft:MortgageDraft; principal:number; initialCash:number; down:number; upfront:number; rate:number; term:number; payment:number; horizon:number; pmiMonths:number; extra:number; payoffMonth:number|null; rows:MortgageRow[]; totals:MortgageTotals; firstYear:MortgageTotals; annual:{year:number;months:number;totals:MortgageTotals;balance:number}[]; balance:number; first:MortgageRow};
export function calculateMortgage(draft:MortgageDraft):{errors:Errors;result:MortgageResult|null;issue?:string} {
 const errors:Errors={}; const num=(key:Exclude<keyof MortgageDraft,'mode'>,min=0,max=MAX_INPUT_MONEY,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
 if(draft.mode!=='purchase'&&draft.mode!=='balance')return {errors,result:null,issue:'Select a supported loan input mode.'};
 const price=draft.mode==='purchase'?num('price',0.01):0, down=draft.mode==='purchase'?num('down',0,price):0;
 const principal=draft.mode==='purchase'?Math.max(0,price-down):num('balance');
 const rate=principal>0?num('annualRate',0,100)/1200:0, term=principal>0?num('term',1,MAX_PERIODS,true):1;
 const annualTax=num('annualTax'),annualInsurance=num('annualInsurance'),hoa=num('hoa'),reserve=num('reserve'),upfront=num('upfront');
 const pmi=principal>0?num('pmi'):0, pmiMonths=principal>0&&pmi>0?num('pmiMonths',0,MAX_PERIODS,true):0;
 const extra=principal>0?num('extra'):0, horizon=num('horizon',1,MAX_PERIODS,true);
 const taxGrowth=num('taxGrowth',-99,100)/100,insuranceGrowth=num('insuranceGrowth',-99,100)/100,hoaGrowth=num('hoaGrowth',-99,100)/100,reserveGrowth=num('reserveGrowth',-99,100)/100;
 if(Object.keys(errors).length)return {errors,result:null};
 try {
  const payment=levelPayment(principal,rate,term), debt=amortizeLevelTerm({principal,rate,term,periods:horizon,extra,events:[]});
  const rows:MortgageRow[]=Array.from({length:horizon},(_,i)=>{
   const year=Math.floor(i/12), d=debt.rows[i];
   const tax=modelAmount(annualTax/12*(1+taxGrowth)**year), insurance=modelAmount(annualInsurance/12*(1+insuranceGrowth)**year);
   const hoaCost=modelAmount(hoa*(1+hoaGrowth)**year), reserveCash=modelAmount(reserve*(1+reserveGrowth)**year);
   // Charge PMI in the modeled payoff month if it is still within the manual coverage assumption.
   const premium=d&&i+1<=pmiMonths?pmi:0;
   const interest=d?.interest??0, regular=d?.regular??0, extraCash=d?.extra??0, principalPaid=d?.netPrincipal??0;
   const expense=modelAmount(interest+tax+insurance+premium+hoaCost);
   const outflow=modelAmount(regular+extraCash+tax+insurance+premium+hoaCost);
   return {month:i+1,regular,extra:extraCash,interest,principal:principalPaid,tax,insurance,pmi:premium,hoa:hoaCost,reserve:reserveCash,expense,outflow,required:modelAmount(outflow+reserveCash),balance:d?.closing??0};
  });
  const all=totals(rows), firstYear=totals(rows.slice(0,12));
  const annual=Array.from({length:Math.ceil(horizon/12)},(_,i)=>{const group=rows.slice(i*12,i*12+12);return {year:i+1,months:group.length,totals:totals(group),balance:group[group.length-1].balance};});
  const initialCash=modelAmount(down+upfront);modelAmount(initialCash+all.required);
  return {errors,result:{draft,principal,initialCash,down,upfront,rate,term,payment,horizon,pmiMonths,extra,payoffMonth:debt.payoffMonth,rows,totals:all,firstYear,annual,balance:debt.balance,first:rows[0]}};
 } catch(error){return {errors,result:null,issue:error instanceof Error?error.message:'Calculation unavailable.'};}
}
export function mortgageSummary(r:MortgageResult){const f=r.first,t=r.totals;return ['Northward Meridian - Mortgage Cash-Flow Planner',`Starting loan ${money(r.principal)}; fixed annual note rate ${decimal(r.rate*1200,6)}%; ${r.principal===0?'no loan':`term ${r.term} months`}; horizon ${r.horizon} months. Initial cash ${money(r.initialCash)} (down ${money(r.down)}, other entered upfront cash ${money(r.upfront)}; balance mode excludes unknown historic cash).`,`Scheduled monthly principal and interest ${money(r.payment)}; month 1 actual regular payment ${money(f.regular)}, extra ${money(f.extra)}, tax ${money(f.tax)}, insurance ${money(f.insurance)}, PMI ${money(f.pmi)}, HOA ${money(f.hoa)}, reserve ${money(f.reserve)}; cash requirement ${money(f.required)}.`,`Through horizon: recurring outflow ${money(t.outflow)}, reserve allocation ${money(t.reserve)}, total recurring cash requirement ${money(t.required)}, initial plus recurring ${money(r.initialCash+t.required)}; principal repaid ${money(t.principal)}, interest ${money(t.interest)}, modeled recurring expenses excluding principal and reserve ${money(t.expense)}, remaining loan ${money(r.balance)}.`,`Annual step changes (after each 12 months): tax ${r.draft.taxGrowth}%, insurance ${r.draft.insuranceGrowth}%, HOA ${r.draft.hoaGrowth}%, reserve ${r.draft.reserveGrowth}%; PMI charged through entered month ${r.pmiMonths} or payoff, whichever comes first, including that month.`,`Modeled fixed-rate monthly schedule; no escrow balance/shortage, lender PMI eligibility, recasting, penalties, utilities, tax deductions or actual maintenance spending. Reserve is a cash allocation, not an incurred expense.`].join('\n');}
export function mortgageCsv(r:MortgageResult){return csvText([['month','regular_PI_USD','extra_principal_USD','interest_USD','principal_repaid_USD','property_tax_USD','insurance_USD','PMI_USD','HOA_USD','reserve_allocation_USD','recurring_expense_USD','recurring_outflow_USD','cash_requirement_USD','closing_debt_USD'],...r.rows.map(x=>[x.month,x.regular,x.extra,x.interest,x.principal,x.tax,x.insurance,x.pmi,x.hoa,x.reserve,x.expense,x.outflow,x.required,x.balance])]);}
