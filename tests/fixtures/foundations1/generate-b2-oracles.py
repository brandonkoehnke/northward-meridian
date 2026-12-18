"""Independent Decimal reference ledger. Run with Python 3; no project imports."""
from decimal import Decimal, getcontext
from pathlib import Path
import json
import random
getcontext().prec = 70
D = Decimal

def make_case(name, debts, budget, periods=60, events=()):
    return dict(name=name, debts=[dict(id=i, principal=str(p), rate=str(r), minimum=str(m)) for i,p,r,m in debts], budget=str(budget), periods=periods, events=[dict(period=k, amount=str(x)) for k,x in events])

def ledger(case, method):
    order = [d['id'] for d in case['debts']]
    terms = {d['id']: tuple(D(d[k]) for k in ('principal','rate','minimum')) for d in case['debts']}
    balance = {i:terms[i][0] for i in order}
    payoff = {i:0 if balance[i]==0 else None for i in order}
    total_interest = D(0); total_cash = D(0); total_unpaid = D(0); used_windfalls=D(0); unused_regular=D(0)
    budget=D(case['budget']); rows=[]; infeasible=None; minimum_required=None
    for month in range(1,case['periods']+1):
        if not any(balance.values()): break
        opening=balance.copy()
        accrued={i:opening[i]*terms[i][1] for i in order if opening[i]>0}
        due={i:opening[i]+accrued[i] for i in accrued}
        fixed={i:min(due[i],terms[i][2]) for i in due}
        minimum=sum(fixed.values(),D(0))
        if minimum>budget:
            infeasible=month;minimum_required=minimum;break
        remaining={i:due[i]-fixed[i] for i in due}
        candidates=[i for i in order if remaining.get(i,D(0))>0]
        if method=='snowball': candidates=sorted(candidates,key=lambda i:(remaining[i],i))
        elif method=='avalanche': candidates=sorted(candidates,key=lambda i:(-terms[i][1],i))
        windfall=sum((D(e['amount']) for e in case['events'] if e['period']==month),D(0))
        # Allocate priority slices using cumulative amounts due, rather than a mutable pool.
        available=budget-minimum+windfall
        preceding=D(0); extras={i:D(0) for i in due}
        for i in candidates:
            extras[i]=max(D(0),min(remaining[i],available-preceding)); preceding+=remaining[i]
        detail=[]
        for i in due:
            cash=fixed[i]+extras[i]
            close=due[i]-cash
            # Roundoff only: Decimal precision creates extremely small residuals at cancellation.
            if abs(close)<D('1e-60'): close=D(0)
            balance[i]=close
            if close==0: payoff[i]=month
            detail.append(dict(id=i,opening=opening[i],interest=accrued[i],minimumPaid=fixed[i],extraPaid=extras[i],paid=cash,interestPaid=min(cash,accrued[i]),principalPaid=max(D(0),cash-accrued[i]),capitalizedInterest=max(D(0),accrued[i]-cash),closing=close))
        cash=sum((r['paid'] for r in detail),D(0)); interest=sum(accrued.values(),D(0)); regular=min(budget,cash); windfall_used=max(D(0),cash-regular)
        total_cash+=cash;total_interest+=interest;total_unpaid+=sum((r['capitalizedInterest'] for r in detail),D(0));used_windfalls+=windfall_used;unused_regular+=budget-regular
        rows.append(dict(period=month,opening=sum(opening.values(),D(0)),interest=interest,paid=cash,closing=sum(balance.values(),D(0)),budgetUsed=regular,windfallUsed=windfall_used,unusedBudget=budget-regular,unusedWindfall=windfall-windfall_used,priority=candidates,accounts=detail))
    ending=sum(balance.values(),D(0)); first=[payoff[i] for i in order if payoff[i] is not None and terms[i][0]>0]
    return dict(strategy=method,status='infeasible' if infeasible else 'paid-off' if ending==0 else 'not-paid-off',payoffMonth=len(rows) if ending==0 and not infeasible else None,firstPayoffMonth=min(first) if first else None,infeasibleMonth=infeasible,requiredMinimum=minimum_required,balance=ending,interest=total_interest,paid=total_cash,capitalizedInterest=total_unpaid,unusedWindfall=sum((D(e['amount']) for e in case['events']),D(0))-used_windfalls,unusedBudget=unused_regular,accounts=[dict(id=i,balance=balance[i],payoffMonth=payoff[i]) for i in order],rows=rows)

cases=[make_case('zero-rate rollover',[(1,100,0,50),(2,200,0,50)],150,12),make_case('positive windfall',[(1,1000,'.01',50),(2,2000,'.02',100)],300,60,[(3,400)]),make_case('custom reversed',[(2,2000,'.02',100),(1,1000,'.01',50)],300,60,[(3,400)]),make_case('budget below capped minimum',[(1,100,0,50),(2,200,0,100)],149,12,[(1,1000)]),make_case('capped min and extra rollover',[(2,20,0,100),(1,100,0,50)],100,12,[(1,100),(3,200)]),make_case('negative amortization',[(1,1000,'.02',0)],5,6),make_case('zero balances',[(1,0,0,500),(2,0,'.01',100)],0,12,[(3,100)]),make_case('stable IDs rather than order',[(9,100,'.01',20),(2,100,'.01',20)],80,12),make_case('same month events',[(1,900,'.01',20),(2,100,'.02',10)],100,36,[(1,50),(1,150),(36,500)]),make_case('single debt',[(1,3000,'.015',0)],200,60),make_case('short cap',[(1,10000,'.01',200),(2,5000,'.02',100)],350,3)]
rng=random.Random(76432)
for k in range(16):
    n=rng.randrange(2,7);debt=[]
    for i in range(1,n+1):
        debt.append((i,rng.randrange(10,200)*10,D(rng.randrange(0,31))/D(1000),rng.randrange(1,7)*10))
    rng.shuffle(debt);budget=sum(t[3] for t in debt)+rng.randrange(1,20)*20
    cases.append(make_case(f'seeded {k+1}',debt,budget,24,[(2,rng.randrange(1,9)*25),(10,100)]))

comp=[]
def comp_case(name,mode,salary='52000',hourly='25',paidHours='40',paidWeeks='52',ptoWeeks='0',actualHours='',bonus='0',benefits='0',overtime='0',multiplier='1.5'):
    draft=dict(mode=mode,salary=salary,hourly=hourly,paidHours=paidHours,paidWeeks=paidWeeks,ptoWeeks=ptoWeeks,actualHours=actualHours,bonus=bonus,benefits=benefits,overtime=overtime,multiplier=multiplier)
    ph=D(paidHours);pw=D(paidWeeks);leave=D(ptoWeeks);worked=pw-leave;actual=D(actualHours or paidHours);ot=D(overtime) if mode=='hourly' else D(0);base=D(salary) if mode=='salary' else D(hourly)*ph*pw;base_rate=base/(ph*pw);otpay=ot*worked*base_rate*D(multiplier);cash=base+otpay+D(bonus);total=cash+D(benefits);hours=worked*(actual+ot)
    comp.append(dict(name=name,draft=draft,expected=dict(base=base,baseHourly=base_rate,paidAnnualHours=ph*pw,workedWeeks=worked,overtimeAnnualHours=ot*worked,overtimePay=otpay,workedHours=hours,cash=cash,total=total,cashPerHour=cash/hours if hours else None,totalPerHour=total/hours if hours else None)))
comp_case('base salary','salary');comp_case('PTO and benefits','salary',ptoWeeks='2',actualHours='40',bonus='2000',benefits='6000');comp_case('hourly overtime','hourly',paidWeeks='50',ptoWeeks='2',overtime='5');comp_case('all leave','salary',ptoWeeks='52',bonus='1000');comp_case('no actual hours','hourly',actualHours='0');comp_case('fractional schedule','hourly',hourly='37.25',paidHours='32.5',paidWeeks='47.5',ptoWeeks='2.25',actualHours='33.5',overtime='3.25',multiplier='2',bonus='1234.56',benefits='9876.54');comp_case('unpaid weeks already reflected in salary','salary',salary='48000',paidWeeks='48',ptoWeeks='2',actualHours='45',overtime='90')
for k in range(18):
    mode='salary' if k%2==0 else 'hourly';pw=rng.randrange(30,53);leave=rng.randrange(0,8);ph=rng.randrange(20,50)
    comp_case(f'seeded {k+1}',mode,salary=str(rng.randrange(25,150)*1000),hourly=str(D(rng.randrange(100,1000))/10),paidHours=str(ph),paidWeeks=str(pw),ptoWeeks=str(leave),actualHours=str(ph+rng.randrange(-5,10)),bonus=str(rng.randrange(0,100)*100),benefits=str(rng.randrange(0,100)*100),overtime=str(rng.randrange(0,10)),multiplier='1.5')

result=dict(schemaVersion=1,debt=[dict(input=c,expected=[ledger(c,m) for m in ('avalanche','snowball','custom')]) for c in cases],compensation=comp)
# Compact JSON keeps the fixture reviewable by tooling and the patch modest.
output=Path(__file__).with_name('finance-b2-oracles.json')
output.write_text(json.dumps(result,default=lambda o:str(o) if isinstance(o,Decimal) else TypeError(),separators=(',',':'))+'\n',encoding='utf-8')
print(f'{len(cases)*3} debt schedules, {sum(len(s["rows"]) for c in result["debt"] for s in c["expected"])} monthly totals, {sum(len(r["accounts"]) for c in result["debt"] for s in c["expected"] for r in s["rows"])} account-months, {len(comp)} compensation cases')
for c in result['debt'][:2]:
    print(c['input']['name'],[(s['strategy'],s['payoffMonth'],s['firstPayoffMonth'],s['interest'].quantize(D('.01')),s['paid'].quantize(D('.01'))) for s in c['expected']])
for c in comp[:3]: print(c['name'],c['expected'])
