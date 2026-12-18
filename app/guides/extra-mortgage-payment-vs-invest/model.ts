import { amortizeLevelTerm } from '../../../lib/finance/fixed-term.ts';
import { levelPayment, type AmortizationResult } from '../../../lib/finance/amortization.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS, eventMap, modelAmount, moneyTolerance } from '../../../lib/finance/common.ts';
import { effectiveAnnual, periodicFromEffective } from '../../../lib/finance/rates.ts';
import { inflationFactor } from '../../../lib/finance/inflation.ts';
import { readNumber, readEvents, money, decimal, csvText, describeEvents, type Errors, type EventDraft } from '../../../lib/finance/forms.ts';
export type CompareDraft={balance:string;annualRate:string;term:string;surplus:string;horizon:string;annualReturn:string;spread:string;inflation:string;events:EventDraft[]};
export const compareDefaults:CompareDraft={balance:'240000',annualRate:'6',term:'360',surplus:'300',horizon:'120',annualReturn:'6',spread:'2',inflation:'3',events:[]};
export function cloneCompare(draft:CompareDraft):CompareDraft{return {...draft,events:draft.events.map(e=>({...e}))};}
export const comparePresets:readonly {id:string;label:string;description:string;draft:CompareDraft}[]=[
 {id:'mortgage-surplus-v1',label:'Compare a monthly surplus',description:'$240,000 mortgage at 6%, $300 monthly surplus, ten-year horizon and 6% assumed net return.',draft:compareDefaults},
 {id:'equal-budget-zero-v1',label:'Zero-rate budget check',description:'$1,200 loan, 12 months, $100 surplus and zero rates. Both strategies finish with equal net positions.',draft:{...compareDefaults,balance:'1200',annualRate:'0',term:'12',surplus:'100',horizon:'12',annualReturn:'0',spread:'2',inflation:'0'}},
 {id:'mortgage-windfall-v1',label:'Windfall and early payoff',description:'$12,000 loan at 6%, $250 surplus and $1,000 in month three, held for 36 months.',draft:{...compareDefaults,balance:'12000',term:'24',surplus:'250',horizon:'36',annualReturn:'8',inflation:'3',events:[{id:1,month:'3',amount:'1000'}]}},
];
export type CompareRow={month:number;budget:number;debt:number;debtPaid:number;interest:number;invested:number;growth:number;assets:number;net:number};
export type Branch={rows:CompareRow[];balance:number;assets:number;net:number;realNet:number;interest:number;debtPaid:number;invested:number;payoffMonth:number|null};
export type Scenario={label:string;rate:number;difference:number|null};
export type CompareResult={draft:CompareDraft;balance:number;rate:number;term:number;surplus:number;horizon:number;annualReturn:number;inflation:number;payment:number;budget:number;totalBudget:number;pay:Branch;invest:Branch;difference:number;realDifference:number;hurdle:number|null;hurdleWithinBounds:boolean;scenarios:Scenario[];events:ReturnType<typeof readEvents>};
function signedAmount(n:number){modelAmount(Math.abs(n));return n;}
function runBranch(debt:AmortizationResult, budgets:readonly number[], rate:number, inflation:number):Branch {
 let assets=0,invested=0;const rows:CompareRow[]=[];
 for(let i=0;i<budgets.length;i++){
  const budget=budgets[i],d=debt.rows[i],debtPaid=d?.paid??0,remaining=d?.closing??0;
  if(debtPaid>budget+moneyTolerance(debtPaid,budget))throw new RangeError('Modeled payment exceeds the matched cash budget.');
  const contribution=Math.max(0,budget-debtPaid), growth=assets*rate;
  assets=modelAmount(assets+growth+contribution);invested=modelAmount(invested+contribution);
  rows.push({month:i+1,budget,debt:remaining,debtPaid,interest:d?.interest??0,invested:contribution,growth,assets,net:signedAmount(assets-remaining)});
 }
 const net=rows[rows.length-1].net;
 return {rows,balance:debt.balance,assets,net,realNet:signedAmount(net/inflationFactor(inflation,budgets.length)),interest:debt.interest,debtPaid:debt.paid,invested,payoffMonth:debt.payoffMonth};
}
export function calculateCompare(draft:CompareDraft):{errors:Errors;result:CompareResult|null;issue?:string}{
 const errors:Errors={}; const num=(key:Exclude<keyof CompareDraft,'events'>,min:number,max:number,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
 const balance=num('balance',0.01,MAX_INPUT_MONEY),rate=num('annualRate',0,100)/1200,term=num('term',1,MAX_PERIODS,true),surplus=num('surplus',0,MAX_INPUT_MONEY),horizon=num('horizon',1,MAX_PERIODS,true);
 const annualReturn=num('annualReturn',-99,100)/100, spread=num('spread',0,50)/100,inflation=num('inflation',-99,100)/100;
 const events=readEvents(draft.events,horizon,errors);
 if(Object.keys(errors).length)return {errors,result:null};
 try{
  const payment=levelPayment(balance,rate,term),budget=modelAmount(payment+surplus),map=eventMap(events,horizon);
  const budgets=Array.from({length:horizon},(_,i)=>modelAmount(budget+(map.get(i+1)??0)));
  const totalBudget=modelAmount(budgets.reduce((a,b)=>a+b,0));
  const normalDebt=amortizeLevelTerm({principal:balance,rate,term,periods:horizon,extra:0,events:[]});
  const acceleratedDebt=amortizeLevelTerm({principal:balance,rate,term,periods:horizon,extra:surplus,events});
  function evaluate(annual:number){const monthly=periodicFromEffective(annual,12);const pay=runBranch(acceleratedDebt,budgets,monthly,inflation),invest=runBranch(normalDebt,budgets,monthly,inflation);const difference=signedAmount(invest.net-pay.net);return {pay,invest,difference,realDifference:signedAmount(difference/inflationFactor(inflation,horizon))};}
  const base=evaluate(annualReturn);
  // With identical budgets and end-month timing, D_t=(1+rI)D_(t-1)+(rI-rL)(B_i-B_p)_(t-1).
  // Remaining debt differences are nonnegative. A unique crossover exists only if a positive difference precedes the horizon.
  const exposed=base.pay.rows.slice(0,-1).some((row,i)=>base.invest.rows[i].debt-row.debt>0);
  const hurdle=exposed?effectiveAnnual(rate*12,12):null;
  const scenarios=[{label:'Lower return',rate:Math.max(-0.99,annualReturn-spread)},{label:'Base return',rate:annualReturn},{label:'Higher return',rate:Math.min(1,annualReturn+spread)}].map(s=>{let difference:number|null=null;try{difference=s.rate===annualReturn?base.difference:evaluate(s.rate).difference;}catch{/* alternative exceeds model limits */}return {...s,difference};});
  return {errors,result:{draft,balance,rate,term,surplus,horizon,annualReturn,inflation,payment,budget,totalBudget,...base,hurdle,hurdleWithinBounds:hurdle!==null&&hurdle<=1&&Number.isFinite(hurdle),scenarios,events}};
 }catch(error){return {errors,result:null,issue:error instanceof Error?error.message:'Calculation unavailable.'};}
}
export function comparePercent(n:number){return `${decimal(n*100,6)}%`;}
export function comparePayoff(n:number|null){return n===null?'Not reached':`${n} ${n===1?'month':'months'}`;}
export function compareSummary(r:CompareResult){return ['Northward Meridian - Extra Mortgage Payment vs. Invest Calculator',`Same starting loan ${money(r.balance)}; annual note rate ${comparePercent(r.rate*12)}; ${r.term} remaining months. Regular payment ${money(r.payment)}; monthly surplus ${money(r.surplus)}; monthly budget ${money(r.budget)}; horizon ${r.horizon} months; matched extra cash: ${describeEvents(r.events)}. Total allocated budget ${money(r.totalBudget)}.`,`Assumed effective annual net investment return ${comparePercent(r.annualReturn)}; inflation ${comparePercent(r.inflation)}. Both incremental portfolios start at zero.`,`Pay first: debt ${money(r.pay.balance)}, portfolio ${money(r.pay.assets)}, net ${money(r.pay.net)}, interest ${money(r.pay.interest)}, payoff ${comparePayoff(r.pay.payoffMonth)}. Invest first: debt ${money(r.invest.balance)}, portfolio ${money(r.invest.assets)}, net ${money(r.invest.net)}, interest ${money(r.invest.interest)}, payoff ${comparePayoff(r.invest.payoffMonth)}.`,`Invest-first minus pay-first net position: ${money(r.difference)} nominal; ${money(r.realDifference)} in start-period dollars. Break-even effective annual return: ${r.hurdle===null?'No distinct crossing within this horizon':comparePercent(r.hurdle)+(r.hurdleWithinBounds?'':' (outside supported return input range)')}.`,`Same property, so home value cancels. All unused payment cash and freed payments go to modeled investment; contributions at month end. No market volatility, actual tax deduction or investment tax model, PMI differences, fees, penalties, sale costs or liquidity guarantee. Constant net return is an assumption, not a forecast.`].join('\n');}
export function compareCsv(r:CompareResult){return csvText([['strategy','month','available_budget_USD','actual_debt_cash_USD','investment_contribution_USD','investment_growth_USD','interest_USD','remaining_debt_USD','portfolio_USD','portfolio_less_debt_USD'],...(['pay','invest'] as const).flatMap(strategy=>r[strategy].rows.map(x=>[strategy,x.month,x.budget,x.debtPaid,x.invested,x.growth,x.interest,x.debt,x.assets,x.net]))]);}
