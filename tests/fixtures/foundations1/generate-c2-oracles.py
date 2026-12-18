"""Independent 70-digit Decimal housing cash-flow and matched-budget fixtures.
No imports from production TS. Run from any directory with Python 3.
"""
from decimal import Decimal as D, getcontext
from pathlib import Path
import json
getcontext().prec=70
ZERO=D(0); ONE=D(1); EPS=D('1e-30'); LIMIT=D('1000000000000')

def payment(p,r,n):
    # Independent discounted sum of unit payments.
    return p/sum((ONE+r)**(-k) for k in range(1,n+1)) if p else ZERO

def clean(v):
    return ZERO if abs(v)<EPS else v

def json_default(v):
    if isinstance(v,D): return str(v)
    raise TypeError(type(v))

def mortgage(d):
    principal=D(d['price'])-D(d['down']) if d['mode']=='purchase' else D(d['balance'])
    down=D(d['down']) if d['mode']=='purchase' else ZERO
    rate=D(d['annualRate'])/1200 if principal else ZERO
    n=int(d['term']) if principal else 1
    pay=payment(principal,rate,n); bal=principal; payoff=0 if not bal else None
    rows=[]
    for k in range(1,int(d['horizon'])+1):
        year=(k-1)//12
        tax=D(d['annualTax'])/12*(ONE+D(d['taxGrowth'])/100)**year
        insurance=D(d['annualInsurance'])/12*(ONE+D(d['insuranceGrowth'])/100)**year
        hoa=D(d['hoa'])*(ONE+D(d['hoaGrowth'])/100)**year
        reserve=D(d['reserve'])*(ONE+D(d['reserveGrowth'])/100)**year
        premium=D(d['pmi']) if bal and k<=int(d['pmiMonths']) else ZERO
        interest=bal*rate; due=bal+interest; regular=min(pay,due); extra=min(D(d['extra']),due-regular)
        principal_paid=regular+extra-interest; bal=clean(due-regular-extra)
        if bal==0 and payoff is None: payoff=k
        expense=interest+tax+insurance+premium+hoa
        outflow=regular+extra+tax+insurance+premium+hoa
        rows.append(dict(month=k,regular=regular,extra=extra,interest=interest,principal=principal_paid,tax=tax,insurance=insurance,pmi=premium,hoa=hoa,reserve=reserve,expense=expense,outflow=outflow,required=outflow+reserve,balance=bal))
    def totals(rs):return {k:sum(r[k] for r in rs) for k in rs[0] if k not in ('month','balance')}
    return dict(principal=principal,initialCash=down+D(d['upfront']),payment=pay,payoffMonth=payoff,balance=bal,totals=totals(rows),firstYear=totals(rows[:12]),rows=rows)

def compare(d):
    balance=D(d['balance']); rate=D(d['annualRate'])/1200;n=int(d['term']);h=int(d['horizon']);surplus=D(d['surplus']);pay=payment(balance,rate,n)
    monthly=pay+surplus;inflation=D(d['inflation'])/100;factor=(ONE+inflation)**(D(h)/12)
    events={}
    for e in d['events']:events[int(e['month'])]=events.get(int(e['month']),ZERO)+D(e['amount'])
    def branch(annual,accelerate):
        monthly_return=(ONE+annual)**(ONE/12)-1
        debt=balance;assets=ZERO;payoff=None;rows=[]
        for k in range(1,h+1):
            available=monthly+events.get(k,ZERO); interest=debt*rate
            payment_amount=min(debt+interest,available if accelerate else pay)
            debt=clean(debt+interest-payment_amount)
            if debt==0 and payoff is None:payoff=k
            contribution=clean(available-payment_amount);growth=assets*monthly_return;assets+=growth+contribution
            rows.append(dict(month=k,budget=available,debt=debt,debtPaid=payment_amount,interest=interest,invested=contribution,growth=growth,assets=assets,net=assets-debt))
        return dict(rows=rows,balance=debt,assets=assets,net=assets-debt,realNet=(assets-debt)/factor,interest=sum(x['interest'] for x in rows),debtPaid=sum(x['debtPaid'] for x in rows),invested=sum(x['invested'] for x in rows),payoffMonth=payoff)
    annual=D(d['annualReturn'])/100;spread=D(d['spread'])/100
    a,b=branch(annual,True),branch(annual,False)
    hurdle=(ONE+rate)**12-1 if any(y['debt']-x['debt']>EPS for x,y in zip(a['rows'][:-1],b['rows'][:-1])) else None
    scenarios=[]
    for rr in (max(D('-.99'),annual-spread),annual,min(ONE,annual+spread)):
        p,i=branch(rr,True),branch(rr,False)
        # Model can omit overflowing alternative cases; these fixture grids stay inside bounds.
        scenarios.append(dict(rate=rr,difference=i['net']-p['net']))
    return dict(payment=pay,budget=monthly,totalBudget=monthly*h+sum(events.values()),difference=b['net']-a['net'],realDifference=(b['net']-a['net'])/factor,hurdle=hurdle,pay=a,invest=b,scenarios=scenarios)

M=dict(mode='purchase',price='300000',down='60000',balance='240000',annualRate='6',term='360',annualTax='3600',annualInsurance='1200',pmi='75',hoa='50',reserve='0',pmiMonths='360',extra='0',horizon='360',upfront='0',taxGrowth='0',insuranceGrowth='0',hoaGrowth='0',reserveGrowth='0')
C=dict(balance='240000',annualRate='6',term='360',surplus='300',horizon='120',annualReturn='6',spread='2',inflation='3',events=[])
mortgages=[];comparisons=[]
def add_m(**kw):
    d=M|kw; mortgages.append(dict(draft=d,expected=mortgage(d)))
def add_c(**kw):
    d=C|kw;comparisons.append(dict(draft=d,expected=compare(d)))
add_m();add_m(mode='balance',balance='120000',term='120',horizon='144',extra='200',pmiMonths='24',reserve='150',taxGrowth='3',insuranceGrowth='5',hoaGrowth='2',reserveGrowth='3',upfront='1000');add_m(down='300000',pmi='0',reserve='150',horizon='12',upfront='3000')
for rate in ['0','0.000001','3.75','6','12']:
    for term,horizon in [('12','6'),('12','18'),('36','48'),('120','25')]:
        for extra in ['0','350']:
            add_m(mode='balance',balance='12345.67',annualRate=rate,term=term,horizon=horizon,extra=extra,pmiMonths='13',reserve='110',taxGrowth='2.5',insuranceGrowth='-3',hoaGrowth='4',reserveGrowth='1')
add_m(mode='balance',balance='0',horizon='25',pmi='100',pmiMonths='10',extra='200',reserve='100',taxGrowth='-10')
add_m(mode='balance',balance='100',annualRate='12',term='12',horizon='2',extra='10000',pmiMonths='12')
for principal, rate, term in [('1000000','12','360'),('240000','30','600'),('240000','100','360'),('100000000','0','120')]:
    add_m(mode='balance',balance=principal,annualRate=rate,term=term,horizon=term,pmi='0',annualTax='0',annualInsurance='0',hoa='0')
add_c();add_c(balance='1200',annualRate='0',term='12',surplus='100',horizon='12',annualReturn='0',inflation='0');add_c(balance='12000',term='24',surplus='250',horizon='36',annualReturn='8',events=[dict(id=1,month='3',amount='1000')])
for loan_rate in ['0','0.000001','6','12']:
    for ret in ['-20','0','5','15']:
        for horizon in ['1','6','24','36']:
            add_c(balance='1234.56',annualRate=loan_rate,term='24',surplus='55',horizon=horizon,annualReturn=ret,inflation='3',events=[] if horizon=='1' else [dict(id=1,month='3',amount='80'),dict(id=2,month='3',amount='20')])
for horizon in ['1','6','12','24']:
    add_c(balance='1200',annualRate='0',term='12',surplus='100',horizon=horizon,annualReturn='0',inflation='0')
    add_c(balance='1200',annualRate='6',term='12',surplus='0',horizon=horizon,annualReturn='8',events=[dict(id=1,month=horizon,amount='100')])
    add_c(balance='1200',annualRate='6',term='12',surplus='0',horizon=horizon,annualReturn='8')
add_c(balance='100',annualRate='12',term='2',surplus='10000',horizon='4',annualReturn='-99',inflation='-10',events=[dict(id=1,month='4',amount='30')])
for principal, rate, term in [('1000000','12','360'),('240000','30','600'),('240000','100','360'),('100000000','0','120')]:
    add_c(balance=principal,annualRate=rate,term=term,horizon=term,surplus='100',annualReturn='0',spread='0',inflation='0')
path=Path(__file__).with_name('finance-c2-oracles.json')
path.write_text(json.dumps(dict(mortgages=mortgages,comparisons=comparisons),default=json_default,separators=(',',':'))+'\n',encoding='utf-8')
print(f'{len(mortgages)} mortgage cases, {len(comparisons)} comparison cases; {sum(len(x["expected"]["rows"]) for x in mortgages)} housing rows; {sum(len(x["expected"]["pay"]["rows"])*2 for x in comparisons)} matched budget rows.')
