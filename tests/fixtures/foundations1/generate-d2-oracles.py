"""Independent Decimal target/annuity oracle, using piecewise-linear weighted sums.
No production module is imported. Regenerate from repository root with Python 3.
"""
from decimal import Decimal as D, localcontext, ROUND_CEILING
from pathlib import Path
import json
import itertools

BASE = dict(initial='10000', target='100000', targetBasis='future', withdrawalRate='0.04', months=120,
            annualReturn='0', inflation='0', personal='500', employer='100', matchRate='0', matchCap='0',
            escalation='0', timing='end')

def params(**changes):
    return {**BASE, **changes}

def oracle(case):
    p = {k:D(v) if k not in ('targetBasis','timing','months') else v for k,v in case.items()}
    n=p['months']; g=(1+p['annualReturn'])**(D(1)/12); inflation=(1+p['inflation'])**(D(1)/12)
    initial=p['initial']; target=p['target']
    if p['targetBasis']=='spending': target /= p['withdrawalRate']
    target_future=target if p['targetBasis']=='future' else target*inflation**n
    target_today=target_future/inflation**n
    multipliers=[(1+p['escalation'])**((m-1)//12) for m in range(1,n+1)]
    weights=[g**(n-m+(1 if p['timing']=='beginning' else 0)) for m in range(1,n+1)]
    def match(x): return p['matchRate']*min(x,p['matchCap'])
    def ending(start):
        return initial*g**n+sum(w*(start*e+p['employer']+match(start*e)) for w,e in zip(weights,multipliers))
    def ledger(start):
        b=initial; personal=employer=growth=D(0); rows=[]
        for m,e in enumerate(multipliers,1):
            a=start*e; fixed=p['employer']; matching=match(a); total=a+fixed+matching
            gain=(b+(total if p['timing']=='beginning' else 0))*(g-1)
            end=b+total+gain
            rows.append(dict(month=m,opening=b,personal=a,fixedEmployer=fixed,match=matching,growth=gain,closing=end,real=end/inflation**m))
            b=end;personal+=a;employer+=fixed+matching;growth+=gain
        assert abs(b-ending(start))<D('1e-48')*max(1,abs(b))
        # Long projections retain independent totals and selected rows, not massive fixtures.
        selected=rows if n<=36 else [r for r in rows if r['month'] in {1,2,12,13,24,25,n//2,n-1,n}]
        return dict(closing=b,real=b/inflation**n,personalPaid=personal,employerPaid=employer,growth=growth,rows=selected)
    planned=ledger(p['personal'])
    tol=D('1e-48')*max(D(1),abs(target_future))
    on_track=planned['closing']>=target_future-tol
    if n==0 and not on_track: need=dict(status='no-solution')
    elif ending(D(0))>=target_future-tol: minimum=D(0);need=None
    elif ending(D(100000000))<target_future-tol: need=dict(status='no-solution')
    else:
        # All growth weights are positive. Between the monthly cap breakpoints,
        # ending value is affine in the starting contribution. Solve the segment.
        cuts=sorted({D(0),D(100000000)}|{p['matchCap']/e for e in multipliers if 0<p['matchCap']/e<100000000})
        minimum=None
        for lo,hi in zip(cuts,cuts[1:]):
            a,b=ending(lo),ending(hi)
            if b>=target_future-tol:
                minimum=lo+(target_future-a)*(hi-lo)/(b-a)
                break
        assert minimum is not None
        need=None
    def ceil_cent(x):
        # Suppress only the Decimal calculation's far-sub-cent numerical residue.
        return (x*100-D('1e-48')*max(1,abs(x*100))).to_integral_value(rounding=ROUND_CEILING)/100
    if need is None:
        required=max(D(0),ceil_cent(minimum));extra=D(0) if on_track else max(D(0),ceil_cent(required-p['personal']))
        adjusted=min(D(100000000),p['personal']+extra);emp=(p['employer']+match(required)) if n else D(0)
        need=dict(status='solved',requiredPersonal=required,requiredEmployer=emp,requiredTotal=required+emp,additional=adjusted-p['personal'],adjusted=ledger(adjusted))
        assert ending(required)>=target_future-tol
        if required>0: assert ending(required-D('.01'))<target_future+tol
    return dict(targetFuture=target_future,targetToday=target_today,planned=planned,shortfall=D(0) if on_track else target_future-planned['closing'],onTrack=on_track,need=need)

with localcontext() as ctx:
    ctx.prec=70
    cases=[BASE, params(target='36000',months=24,matchRate='0.5',matchCap='600',escalation='0.1',timing='beginning'),params(initial='0',target='1200',targetBasis='spending',months=12,inflation='0.1',personal='2500',employer='0'),params(months=0),params(months=0,target='10000'),params(target='0'),params(personal='1200'),params(initial='0',target='100000000',months=1,annualReturn='-0.99',employer='0',timing='beginning'),params(initial='0',target='0',months=0,personal='500'),params(initial='0',target='0.01',months=1,personal='0',employer='0'),params(initial='0',target='100000000',months=1,personal='0',employer='0')]
    # Grid exercises fixed and capped match, both timing conventions, negative/near-zero/positive rates, inflation, partial years and long horizons.
    for rate,months,match,timing in itertools.product(['-0.2','0','0.0000000001','0.06','0.15'],[1,13,120,360],['0','0.5'],['end','beginning']):
        cases.append(params(target='150000',targetBasis='today',months=months,annualReturn=rate,inflation='0.025',matchRate=match,matchCap='700',escalation='0.03',timing=timing))
    for n in [6,12,24,36,600]:
        for target in ['2500','10000','30000','70000','120000']:
            cases.append(params(initial='0',target=target,months=n,personal='300',employer='20',matchRate='1',matchCap='500',escalation='0.1'))
    for target in ['0.01','1000','100000','100000000']:
        for n in [12,600]:
            cases.append(params(initial='0',target=target,months=n,personal='0',employer='0',annualReturn='-0.9',inflation='0',matchRate='0.25',matchCap='1200',escalation='0'))
    cases.extend([params(initial='100000000',target='100000000',months=600,annualReturn='0.0000000001',personal='0',employer='0'),params(initial='0',target='5000',targetBasis='spending',months=240,annualReturn='0.06',inflation='0.03',withdrawalRate='0.035',personal='300',employer='150'),params(target='200000',targetBasis='today',months=120,inflation='-0.01',annualReturn='-0.03',matchRate='0.5',matchCap='800')])
    result=[{'input':{k:(float(v) if k not in ('targetBasis','timing','months') else v) for k,v in c.items()},'expected':oracle(c)} for c in cases]
    def serialize(value):
        if isinstance(value,D):return float(value)
        raise TypeError(type(value))
    dest=Path(__file__).with_name('finance-d2-oracles.json');dest.write_text(json.dumps(result,default=serialize,separators=(',',':'),allow_nan=False)+'\n',encoding='utf8')
    print(f'{len(result)} independent cases; {sum(len(c["expected"]["planned"]["rows"])+len(c["expected"]["need"].get("adjusted",{}).get("rows",[])) for c in result)} sampled ledger rows')
