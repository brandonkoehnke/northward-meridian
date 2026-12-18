"""Independent Decimal schedule and inverse oracles for the B1 repair.
No production JS code imported; use a high-precision monthly ledger.
"""
from decimal import Decimal as D, localcontext, ROUND_CEILING
from fractions import Fraction
from pathlib import Path
import json


def ledger(principal, rate_pct, payment, months, recurring, events):
    r = rate_pct / D(1200)
    balance = principal
    rows = []
    total_interest = total_paid = capitalized = applied = D(0)
    for m in range(1, months + 1):
        if balance == 0:
            break
        opening = balance
        interest = opening * r
        due = opening + interest
        if due > D('1e12'):
            return {'overflow': True}
        # Decimal rounding only; not lender cent rounding.
        regular = min(payment, due)
        if due - regular < D('1e-160'):
            regular = due
        re = min(recurring, due - regular)
        le = min(sum((amount for month, amount in events if month == m), D(0)), due - regular - re)
        actual = regular + re + le
        extra_interest = min(re + le, max(D(0), interest - regular))
        cap = max(D(0), interest - actual)
        balance = due - actual
        if balance < D('1e-160'):
            balance = D(0)
        total_interest += interest
        total_paid += actual
        capitalized += cap
        applied += le
        rows.append(dict(period=m, opening=opening, interest=interest, regular=regular,
                         regularPrincipal=max(D(0), regular-interest), recurringExtra=re, lumpExtra=le,
                         extra=re+le, extraInterest=extra_interest, extraPrincipal=re+le-extra_interest,
                         capitalizedInterest=cap, paid=actual, netPrincipal=actual-interest, closing=balance))
    indexes = {0, 1, 11, 59, len(rows)//2, len(rows)-2, len(rows)-1}
    return dict(overflow=False, payoffMonth=len(rows) if balance == 0 else None, balance=balance,
                interest=total_interest, paid=total_paid, capitalizedInterest=capitalized,
                principalRepaid=principal-balance, unusedEventAmount=sum((a for _,a in events),D(0))-applied,
                finalPayment=rows[-1]['paid'] if balance == 0 and rows else None,
                count=len(rows), rows=[rows[i] for i in sorted(indexes) if 0 <= i < len(rows)])


def required_cent(principal, rate_pct, term):
    # Exact independent present-value factor; Decimal alone can straddle a cent
    # boundary when the mathematical payment is an exact cent.
    p, r = Fraction(principal), Fraction(rate_pct) / 1200
    factor = term if r == 0 else (1 - (1 + r) ** (-term)) / r
    cents = -(-(p * 100 / factor).numerator // (p * 100 / factor).denominator)
    return D(cents) / 100

def make_case(mode, p, rate, n, payment=None, extra='0', events=(), target=None, horizon=600):
    p,r,e = D(p),D(rate),D(extra)
    if mode == 'term':
        periodic=r/1200
        a=p/n if r==0 else p*periodic/(1-(1+periodic)**(-n))
    else:
        a=D(payment)
    if target is not None:
        cents=required_cent(p,r,target)
    else:
        cents=None
    cash_events=[(m,D(v)) for m,v in events]
    return dict(draft=dict(mode=mode, principal=str(p), annualRate=str(r), term=str(n), payment=str(a) if mode=='payment' else '0', extra=str(e), horizon=str(horizon), inspectMonth=str(min(12,horizon)), targetTerm='' if target is None else str(target), startMonth='', events=[dict(id=i+1,month=str(m),amount=str(v)) for i,(m,v) in enumerate(cash_events)]), expectedPayment=a, budget=a+e if mode=='payment' else None,
                targetPayment=cents, baseline=ledger(p,r,a,horizon,D(0),[]), accelerated=ledger(p,r,a,horizon,e,cash_events))


def debt_case(debts, budget, periods, events=()):
    # Independent cumulative-priority slices; no production fixed-point code.
    terms={i:(D(p),D(r)/1200,D(m)) for i,p,r,m in debts}
    order=list(terms); cash=D(budget); events=[(m,D(v)) for m,v in events]
    results=[]
    for strategy in ('avalanche','snowball','custom'):
        balances={i:terms[i][0] for i in order}; payoff={i:0 if not balances[i] else None for i in order}
        accrued=paid=capitalized=windfall_used=unused_regular=D(0); rows=[]; infeasible=None
        for month in range(1,periods+1):
            if not any(balances.values()): break
            active=[i for i in order if balances[i]>0]; opening=sum(balances.values(),D(0)); interest={i:balances[i]*terms[i][1] for i in active}; due={i:balances[i]+interest[i] for i in active}
            if sum(due.values(),D(0))>D('1e12'):
                results.append(dict(strategy=strategy,overflow=True));break
            minima={i:min(due[i],terms[i][2]) for i in active}; minimum=sum(minima.values(),D(0))
            if minimum>cash:
                infeasible=month;break
            remaining={i:due[i]-minima[i] for i in active}; priority=[i for i in active if remaining[i]>0]
            if strategy=='avalanche':priority.sort(key=lambda i:(-terms[i][1],i))
            if strategy=='snowball':priority.sort(key=lambda i:(remaining[i],i))
            windfall=sum((v for m,v in events if m==month),D(0)); free=cash-minimum+windfall; preceding=D(0); extra={i:D(0) for i in active}
            for i in priority:
                extra[i]=max(D(0),min(remaining[i],free-preceding));preceding+=remaining[i]
            actual=minimum+sum(extra.values(),D(0)); month_interest=sum(interest.values(),D(0)); detail=[]
            for i in active:
                payment=minima[i]+extra[i]; balance=due[i]-payment
                if abs(balance)<D('1e-160'):balance=D(0)
                cap=max(D(0),interest[i]-payment);capitalized+=cap
                detail.append(dict(id=i,opening=balances[i],interest=interest[i],paid=payment,closing=balance,minimumPaid=minima[i],extraPaid=extra[i]))
                balances[i]=balance
                if balance==0:payoff[i]=month
            regular=min(cash,actual);used=actual-regular;windfall_used+=used;unused_regular+=cash-regular;accrued+=month_interest;paid+=actual
            rows.append(dict(period=month,opening=opening,interest=month_interest,paid=actual,closing=sum(balances.values(),D(0)),budgetUsed=regular,windfallUsed=used,priority=priority,accounts=detail))
        if results and results[-1].get('strategy')==strategy and results[-1].get('overflow'):continue
        ending=sum(balances.values(),D(0)); indexes={0,1,11,59,len(rows)//2,len(rows)-2,len(rows)-1}
        results.append(dict(strategy=strategy,overflow=False,status='infeasible' if infeasible else 'paid-off' if ending==0 else 'not-paid-off',payoffMonth=len(rows) if ending==0 and not infeasible else None,infeasibleMonth=infeasible,balance=ending,interest=accrued,paid=paid,capitalizedInterest=capitalized,unusedWindfall=sum((v for _,v in events),D(0))-windfall_used,unusedBudget=unused_regular,count=len(rows),accounts=[dict(id=i,balance=balances[i],payoffMonth=payoff[i]) for i in order],rows=[rows[i] for i in sorted(indexes) if 0<=i<len(rows)]))
    return dict(draft=dict(debts=[dict(id=i,balance=str(p),annualRate=str(r),minimum=str(m)) for i,p,r,m in debts],budget=str(budget),horizon=str(periods),events=[dict(id=i+1,month=str(m),amount=str(v)) for i,(m,v) in enumerate(events)]),expected=results)

def main():
    cases=[]
    with localcontext() as ctx:
        ctx.prec=210
        # Cover the full original conditioning grid through the public guide model.
        for p in ['0.01','1000','12000','1000000','100000000']:
            for r in ['0','0.000001','3.75','6','12','30','100']:
                for n in [1,12,360,600]:
                    cases.append(make_case('term',p,r,n,target=n))
        for p in ['1000','100000000']:
            for r in ['0','0.000001','6','30','100']:
                for n in [12,600]:
                    cases.append(make_case('term',p,r,n,extra='0.01',events=[(1,'0.01'),(3,'2'),(3,'3'),(600,'100')],target=n))
                    cases.append(make_case('term',p,r,n,extra=p,events=[(600,'100')],target=n))
        # Entered payment stays the entered payment, including near-interest-only,
        # underpayment and exact interest-only cases. No inferred term.
        for p in ['1000','100000000']:
            for rate in ['0','6','30','100']:
                interest=D(p)*D(rate)/1200
                for gap in [D('0.01'),D('0'),D('-0.01')]:
                    pay=max(D(0), (interest*100).to_integral_value(rounding=ROUND_CEILING)/100+gap)
                    cases.append(make_case('payment',p,rate,12,payment=str(pay),target=600))
                    cases.append(make_case('payment',p,rate,12,payment=str(pay),extra='0.01',events=[(5,'0.01'),(12,'100'),(12,'1'),(600,'1')],target=600))
        cases += [make_case('payment','100000000','100',12,payment='8333333.34',target=600),
                  make_case('payment','100000000','100',12,payment='8333333.333333333',target=600),
                  make_case('payment','100000000','30',12,payment='2500000.92',target=600),
                  make_case('payment','1000','12',12,payment='5',extra='8',horizon=3,target=3),
                  make_case('payment','1000','0',12,payment='0',events=[(12,'1000'),(13,'100')],horizon=24,target=3),
                  make_case('payment','1000','12',12,payment='10',extra='0',target=12)]
        # Test exact cent thresholds and near-zero positive note rates independently.
        # Python's 210-digit context is sufficient for these rate magnitudes.
        inverses=[]
        for p in ['0.01','1000','1200','100000000']:
            for r in ['0','1e-100','0.00000001','0.12','6','30','100']:
                for n in [1,3,12,600]:
                    inverses.append(dict(principal=p,annualRatePercent=r,term=n,rounded=required_cent(D(p),D(r),n)))
        multi=[
            debt_case([(1,'100000000','100','0'),(2,'0.01','0','0.01')],'8333333.35',600),
            debt_case([(3,'100000000','100','8333333.34'),(2,'500','6','5')],'8333340',600,[(20,'0.01'),(20,'5')]),
            debt_case([(9,'1200','100','100'),(2,'1200','100','100')],'200',600),
            debt_case([(9,'1000','0','333.333'),(2,'1000','0','333.333')],'666.666',3),
            debt_case([(9,'1000','30','25'),(2,'1000','30','25')],'50.01',600,[(12,'0.01'),(36,'100')]),
            debt_case([(3,'100000000','100','0'),(2,'0.01','0','0')],'8333333.34',600),
            debt_case([(1,'100','0','50'),(2,'100','0','50')],'99.99',12,[(1,'1000')]),
            debt_case([(1,'100000000','100','0'),(2,'100000000','100','0')],'0',600),
        ]
    path=Path(__file__).with_name('finance-e-oracles.json')
    path.write_text(json.dumps({'cases':cases,'inverses':inverses,'debt':multi},default=lambda v:str(v),separators=(',',':'))+'\n',encoding='utf-8')
    print(f'{len(cases)} guide scenarios, {len(inverses)} inverse cases; {sum(len(c[side].get("rows",[])) for c in cases for side in ["baseline","accelerated"])} sampled rows; {len(multi)*3} multi-account ledgers')

if __name__=='__main__': main()
