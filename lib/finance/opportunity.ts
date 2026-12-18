import { bounded, modelAmount, moneyTolerance, MAX_INPUT_MONEY, MAX_PERIODS } from './common.ts';
import { periodicFromEffective } from './rates.ts';
import { inflationFactor } from './inflation.ts';
import { levelPayment } from './amortization.ts';
import { amortizeLevelTerm } from './fixed-term.ts';
export type OpportunityInput={initial:number;monthly:number;months:number;cashReturn:number;investmentReturn:number;inflation:number;debt:null|{balance:number;annualNote:number;term:number}};
export type OpportunityKind='spend'|'cash'|'invest'|'debt';
export type OpportunityRow={month:number;budget:number;spent:number;debtPaid:number;interest:number;debt:number;cashContribution:number;investmentContribution:number;cashGrowth:number;investmentGrowth:number;cash:number;investment:number;assets:number;net:number};
export type OpportunityBranch={kind:OpportunityKind;rows:OpportunityRow[];assets:number;cash:number;investment:number;net:number;realNet:number;debt:number;interest:number;spent:number;debtPaid:number;contributed:number;growth:number;payoffMonth:number|null};
const signed=(n:number)=>{modelAmount(Math.abs(n));return n;};
export function projectOpportunity(input:OpportunityInput){
 const {initial,monthly,months,cashReturn,investmentReturn,inflation,debt}=input;
 bounded(initial,'Available cash now',0,MAX_INPUT_MONEY);bounded(monthly,'Monthly discretionary cash',0,MAX_INPUT_MONEY);bounded(months,'Horizon',0,MAX_PERIODS,true);
 bounded(cashReturn,'Cash annual return',-0.99,1);bounded(investmentReturn,'Investment annual return',-0.99,1);bounded(inflation,'Inflation',-0.99,1);
 const cr=periodicFromEffective(cashReturn,12),ir=periodicFromEffective(investmentReturn,12),price=inflationFactor(inflation,months);
 if(debt){bounded(debt.balance,'Debt balance',0.01,MAX_INPUT_MONEY);bounded(debt.annualNote,'Annual note rate',0,1);bounded(debt.term,'Remaining term',1,MAX_PERIODS,true);}
 const principal=debt?.balance??0,rate=(debt?.annualNote??0)/12,term=debt?.term??1,payment=debt?levelPayment(principal,rate,term):0;
 const normal=debt&&months>0?amortizeLevelTerm({principal,rate,term,periods:months,extra:0,events:[]}):null;
 // The baseline schedule provides a well-conditioned remaining balance. An initial
 // extra payment reduces it immediately; the original payment is never recast.
 function branch(kind:OpportunityKind):OpportunityBranch{
  let balance=principal,cash=0,investment=0,spent=0,paid=0,interestTotal=0,contributed=0,growth=0,offset=0,payoffMonth:number|null=null;
  const rows:OpportunityRow[]=[];
  const initialDebt=kind==='debt'?Math.min(initial,balance):0;
  offset=initialDebt;balance-=initialDebt;paid=initialDebt;
  if(debt&&balance===0)payoffMonth=0;
  const initialSpent=kind==='spend'?initial:0,initialCash=kind==='cash'?initial:0,initialInvest=kind==='invest'?initial:kind==='debt'?initial-initialDebt:0;
  spent=initialSpent;cash=initialCash;investment=initialInvest;contributed=initialCash+initialInvest;
  rows.push({month:0,budget:initial,spent:initialSpent,debtPaid:initialDebt,interest:0,debt:balance,cashContribution:initialCash,investmentContribution:initialInvest,cashGrowth:0,investmentGrowth:0,cash,investment,assets:modelAmount(cash+investment),net:signed(cash+investment-balance)});
  for(let month=1;month<=months;month++){
   const budget=modelAmount(payment+monthly),interest=balance*rate,due=modelAmount(balance+interest),regular=Math.min(payment,due);
   let closing=0,extra=0;
   if(kind==='debt'&&balance>0){
    const grown=offset*(1+rate),scheduled=normal?.rows[month-1]?.closing??0;
    const afterRegular=Math.max(0,scheduled-grown);extra=Math.min(monthly,afterRegular);closing=afterRegular-extra;offset=grown+extra;
    if(Math.abs(due-regular-extra-closing)>moneyTolerance(principal,due,regular)*8)throw new RangeError('Debt branch exceeds supported numerical precision.');
   }else if(kind!=='debt'){closing=normal?.rows[month-1]?.closing??0;}
   const debtPaid=regular+extra,spending=kind==='spend'?monthly:0,cc=kind==='cash'?monthly:0,ic=Math.max(0,budget-debtPaid-spending-cc);
   if(Math.abs(budget-debtPaid-spending-cc-ic)>moneyTolerance(budget)*8)throw new RangeError('Cash allocation is inconsistent.');
   const cg=cash*cr,ig=investment*ir;cash=modelAmount(cash+cg+cc);investment=modelAmount(investment+ig+ic);balance=modelAmount(closing);
   interestTotal=modelAmount(interestTotal+interest);paid=modelAmount(paid+debtPaid);spent=modelAmount(spent+spending);contributed=modelAmount(contributed+cc+ic);growth=signed(growth+cg+ig);
   const assets=modelAmount(cash+investment),net=signed(assets-balance);
   if(debt&&balance===0&&payoffMonth===null)payoffMonth=month;
   rows.push({month,budget,spent:spending,debtPaid,interest,debt:balance,cashContribution:cc,investmentContribution:ic,cashGrowth:cg,investmentGrowth:ig,cash,investment,assets,net});
  }
  const last=rows[rows.length-1];return {kind,rows,assets:last.assets,cash,investment,net:last.net,realNet:signed(last.net/price),debt:balance,interest:interestTotal,spent,debtPaid:paid,contributed,growth,payoffMonth};
 }
 const branches:OpportunityBranch[]=(debt?['spend','cash','invest','debt'] as const:['spend','cash','invest'] as const).map(branch);
 const spending=branches[0],invest=branches[2],resources=modelAmount(initial+monthly*months),budget=modelAmount(initial+(payment+monthly)*months);
 return {input,branches,resources,budget,payment,foregone:signed(invest.net-spending.net),foregoneGrowth:signed(invest.net-spending.net-resources),realForegone:signed((invest.net-spending.net)/price)};
}
