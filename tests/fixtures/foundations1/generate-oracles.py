"""Independent Decimal reference schedules. No imports from production TypeScript.
Run: python tests/fixtures/foundations1/generate-oracles.py
Only overwrites finance-b1-oracles.json beside this script; never legacy fixtures.
"""
from decimal import Decimal as D, getcontext, ROUND_CEILING
from itertools import product
from pathlib import Path
import json

getcontext().prec = 70
ZERO = D(0)
ONE = D(1)
def text(x):
    return str(x)

def cash_case(rate, periods, timing, eventful):
    p, c, r = D('1000'), D('75.25'), D(rate)
    events = ([{'period': 1, 'amount': '20'}, {'period': periods, 'amount': '15.5'},
               {'period': periods, 'amount': '4.5'}] if eventful else [])
    balance, contributed, rows = p, p, []
    for month in range(1, periods + 1):
        opening = balance
        # Deposit first only for annuity due. All one-off payments are month-end.
        before_growth = opening + (c if timing == 'beginning' else ZERO)
        interest = before_growth * r
        lump = sum((D(e['amount']) for e in events if e['period'] == month), ZERO)
        balance = before_growth + interest + (c if timing == 'end' else ZERO) + lump
        contributed += c + lump
        rows.append(dict(period=month, opening=text(opening), growth=text(interest), lump=text(lump), closing=text(balance)))
    factor = sum(((ONE + r) ** k for k in range(periods)), ZERO)
    if timing == 'beginning':
        factor *= ONE + r
    without_regular = p * (ONE+r)**periods + sum((D(e['amount']) * (ONE+r)**(periods-e['period']) for e in events), ZERO)
    target = max(D('3000'), balance + D('250'))
    required = max(ZERO, (target-without_regular) / factor)
    cents = (required*100).to_integral_value(rounding=ROUND_CEILING)/100
    return {'input':dict(initial=text(p),recurring=text(c),rate=rate,periods=periods,timing=timing,events=events),
            'expected':dict(closing=text(balance),contributed=text(contributed),growth=text(balance-contributed),rows=rows,
                            target=text(target),required=text(required),roundedContribution=text(cents))}

def loan_case(p, rate, payment, horizon, extra, events):
    balance, r, a, x = D(p), D(rate), D(payment), D(extra)
    interest_total, paid_total, capitalized, applied_events = ZERO, ZERO, ZERO, ZERO
    rows=[]
    for month in range(1,horizon+1):
        if balance == 0: break
        opening=balance
        interest=opening*r
        due=opening+interest
        # Tiny Decimal division residue in a mathematically exact annuity is not debt.
        regular = min(a, due) if abs(due-a)>D('1e-40') else due
        recurring=min(x,due-regular)
        requested=sum((D(e['amount']) for e in events if e['period']==month),ZERO)
        lump=min(requested,due-regular-recurring)
        total=regular+recurring+lump
        extra_interest=min(recurring+lump,max(ZERO,interest-regular))
        unpaid=max(ZERO,interest-total)
        balance=due-total
        interest_total+=interest;paid_total+=total;capitalized+=unpaid;applied_events+=lump
        rows.append(dict(period=month, opening=text(opening),interest=text(interest),regular=text(regular),
                         recurringExtra=text(recurring),lumpExtra=text(lump),extraInterest=text(extra_interest),
                         extraPrincipal=text(recurring+lump-extra_interest),capitalizedInterest=text(unpaid),
                         paid=text(total),netPrincipal=text(total-interest),closing=text(balance)))
    return {'input':dict(principal=p,rate=rate,payment=payment,periods=horizon,extra=extra,events=events),
            'expected':dict(status='paid-off' if balance==0 else 'not-paid-off',balance=text(balance),
                            interest=text(interest_total),paid=text(paid_total),capitalizedInterest=text(capitalized),
                            unusedEventAmount=text(sum((D(e['amount']) for e in events),ZERO)-applied_events),
                            payoffMonth=len(rows) if balance==0 else None,rows=rows)}

cash=[cash_case(r,n,t,e) for r,n,t,e in product(['0','0.000000000001','-0.02','0.005','0.01','-0.1'],[1,12,60],['end','beginning'],[False,True])]
loans=[]
for rate,term,extra,eventful in product(['0','0.000000000001','0.01','0.04'],[1,12,60],['0','37.5'],[False,True]):
    p=D('12000');r=D(rate)
    a=p/D(term) if not r else p*r*(ONE+r)**term / ((ONE+r)**term-ONE)
    events=[{'period':1,'amount':'200'},{'period':term,'amount':'500'}] if eventful else []
    row=loan_case(str(p),rate,str(a),600,extra,events)
    row['term']=term;loans.append(row)
loans.extend([
    loan_case('1000','0.01','5',3,'0',[]),
    loan_case('1000','0.01','5',3,'8',[]),
    loan_case('1000','0.01','10',3,'0',[]),
    loan_case('1000','0','0',24,'0',[{'period':12,'amount':'1000'},{'period':24,'amount':'250'}]),
    loan_case('1000','0','100',24,'2000',[{'period':1,'amount':'500'},{'period':2,'amount':'200'}]),
    loan_case('12000','0.01',str(D('12000')*D('.01')/(ONE-(ONE+D('.01'))**(-12))),600,'0',[{'period':3,'amount':'500'}]),
])
output={'schemaVersion':1,'method':'Python Decimal precision 70; independently implemented monthly recurrences and geometric sums; all expected decimals retained as strings.',
        'cash':cash,'loans':loans}
path=Path(__file__).with_name('finance-b1-oracles.json')
path.write_text(json.dumps(output,indent=2)+'\n',encoding='utf-8')
print(f'{len(cash)} savings cases; {len(loans)} loan cases; {sum(len(c["expected"]["rows"]) for c in cash+loans)} independently calculated monthly rows.')
