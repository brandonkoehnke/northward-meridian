import { effectiveAnnual, nominalFromEffective, periodicFromEffective } from '../../../lib/finance/rates.ts';
import { installmentYield } from '../../../lib/finance/installment-yield.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS, modelAmount, moneyTolerance } from '../../../lib/finance/common.ts';
import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';
export const frequencies = [1, 2, 4, 12, 52, 365] as const;
export const frequencyLabel = (n: number) => (({1:'Annual',2:'Semiannual',4:'Quarterly',12:'Monthly',52:'Weekly',365:'Daily (365)'} as Record<number,string>)[n] ?? `${n} per year`);
export const percent = (n: number) => `${decimal(n * 100, 6)}%`;
export type RateDraft = { mode: 'nominal' | 'effective' | 'loan'; nominal: string; effective: string; frequency: string; deposit: string; proceeds: string; fee: string; placement: 'cash' | 'financed'; payment: string; months: string };
export const rateDefaults: RateDraft = {mode:'nominal',nominal:'5',effective:'5',frequency:'12',deposit:'10000',proceeds:'1200',fee:'0',placement:'cash',payment:'100',months:'12'};
export const ratePresets: readonly {id:string;label:string;description:string;draft:RateDraft}[] = [
  {id:'monthly-nominal-v1',label:'Nominal to effective',description:'Synthetic 12% nominal, monthly compounding, $10,000 retained for one year.',draft:{...rateDefaults,nominal:'12'}},
  {id:'effective-to-nominal-v1',label:'Effective to nominal',description:'Synthetic 5% annual effective yield, quarterly compounding.',draft:{...rateDefaults,mode:'effective',frequency:'4'}},
  {id:'upfront-fee-v1',label:'Loan with upfront fee',description:'$1,200 before $60 cash fee, twelve equal $100 end-of-month payments.',draft:{...rateDefaults,mode:'loan',fee:'60'}},
];
export type DepositResult = {kind:'deposit';draft:RateDraft;nominal:number;effective:number;periodic:number;frequency:number;deposit:number;ending:number;interest:number;comparison:{frequency:number;effective:number;ending:number}[]};
export type LoanResult = {kind:'loan';draft:RateDraft;proceeds:number;fee:number;balance:number;net:number;payment:number;months:number;monthly:number;nominal:number;effective:number;total:number;cost:number;residual:number};
export type RateResult = DepositResult | LoanResult;
export function calculateRate(draft:RateDraft):{errors:Errors;result:RateResult|null;issue?:string} {
  const errors:Errors={};
  const num=(key:keyof RateDraft,min:number,max:number,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
  try {
    if (draft.mode === 'loan') {
      const proceeds=num('proceeds',0.01,MAX_INPUT_MONEY),fee=num('fee',0,MAX_INPUT_MONEY),payment=num('payment',0.01,MAX_INPUT_MONEY),months=num('months',1,MAX_PERIODS,true);
      if (!['cash','financed'].includes(draft.placement)) errors.placement='Select the fee placement.';
      const net=draft.placement==='cash'?proceeds-fee:proceeds, balance=draft.placement==='financed'?proceeds+fee:proceeds;
      if (net<0.01) errors.fee='Cash fee must leave at least $0.01 in net proceeds.';
      if (balance>MAX_INPUT_MONEY) errors.fee='Financed balance exceeds $100 million.';
      if(Object.keys(errors).length)return {errors,result:null};
      const yieldResult=installmentYield(net,payment,months);
      // A nonnegative borrower yield alone does not establish that the entered
      // payments can repay the face balance. Reject a negative note yield.
      if(yieldResult.total+moneyTolerance(yieldResult.total,balance)<balance) return {errors,result:null,issue:'Total payments are below the modeled loan balance. Enter the actual equal payments including any financed fee.'};
      return {errors,result:{kind:'loan',draft,proceeds,fee,balance,net,payment,months,...yieldResult}};
    }
    if(!['nominal','effective'].includes(draft.mode))return {errors,result:null,issue:'Select a supported calculation mode.'};
    const frequency=num('frequency',1,365,true),deposit=num('deposit',0,MAX_INPUT_MONEY);
    const rate=draft.mode==='nominal'?num('nominal',0,100)/100:num('effective',0,200)/100;
    if(!frequencies.some(f=>f===frequency))errors.frequency='Select an offered compounding frequency.';
    if(Object.keys(errors).length)return {errors,result:null};
    const nominal=draft.mode==='nominal'?rate:nominalFromEffective(rate,frequency);
    const effective=draft.mode==='effective'?rate:effectiveAnnual(nominal,frequency);
    const periodic=periodicFromEffective(effective,frequency);
    const ending=modelAmount(deposit*(1+effective));
    const comparison=frequencies.map(f=>{const e=effectiveAnnual(nominal,f);return {frequency:f,effective:e,ending:modelAmount(deposit*(1+e))};});
    return {errors,result:{kind:'deposit',draft,nominal,effective,periodic,frequency,deposit,ending,interest:ending-deposit,comparison}};
  }catch(error){return {errors,result:null,issue:error instanceof Error?error.message:'Calculation unavailable.'};}
}
export function rateSummary(r:RateResult) {
  const head='Northward Meridian - APY / APR / Effective Rate Converter';
  if(r.kind==='loan')return [head,`Equal end-of-month payments: ${money(r.payment)} x ${r.months}; amount before fee ${money(r.proceeds)}; ${r.draft.placement} fee ${money(r.fee)}; loan balance ${money(r.balance)}; net proceeds ${money(r.net)}.`,`Monthly modeled yield ${percent(r.monthly)}; nominal annualized modeled borrowing yield ${percent(r.nominal)}; effective annualized modeled borrowing yield ${percent(r.effective)}.`,`Total payments ${money(r.total)}; cost above net proceeds ${money(r.cost)}. No irregular payments, balloon, fee classification, statutory APR, daily interest or legal disclosure calculation.`].join('\n');
  return [head,`Nominal annual rate ${percent(r.nominal)}; ${r.frequency} equal periods/year; periodic rate ${percent(r.periodic)}; effective annual yield ${percent(r.effective)}.`,`Deposit ${money(r.deposit)}; after one year ${money(r.ending)}; modeled interest ${money(r.interest)}. Constant rate, retained interest, no fees, taxes, changes or withdrawals. Not a statutory deposit disclosure or loan APR.`].join('\n');
}
export function rateCsv(r:RateResult){return csvText(r.kind==='loan'?[['measure','value','unit'],['fee_placement',r.draft.placement,''],['amount_before_fee',r.proceeds,'USD'],['fee',r.fee,'USD'],['loan_balance',r.balance,'USD'],['net_proceeds',r.net,'USD'],['monthly_payment',r.payment,'USD'],['months',r.months,'months'],['monthly_yield',r.monthly*100,'%'],['nominal_annualized_yield',r.nominal*100,'%'],['effective_annualized_yield',r.effective*100,'%'],['total_payments',r.total,'USD'],['cost_above_net_proceeds',r.cost,'USD']]:[['periods_per_year','selected_frequency','nominal_annual_percent','effective_annual_percent','initial_USD','ending_USD'],...r.comparison.map(c=>[c.frequency,c.frequency===r.frequency?'yes':'no',r.nominal*100,c.effective*100,r.deposit,c.ending])]);}
