"""Independent 70-digit Decimal ledger for D1. No TypeScript or generated engine output."""
from decimal import Decimal as D, getcontext
from pathlib import Path
import json
getcontext().prec=70
ZERO=D(0); ONE=D(1)
def serial(value):
 if isinstance(value,D): return format(value,'.35g')
 if isinstance(value,dict):return {k:serial(v) for k,v in value.items()}
 if isinstance(value,list):return [serial(v) for v in value]
 return value

def opportunity(d):
 initial,monthly,months=D(d['initial']),D(d['monthly']),int(d['months'])
 cr=(ONE+D(d['cashReturn'])/100)**(ONE/12)-1; ir=(ONE+D(d['investmentReturn'])/100)**(ONE/12)-1
 price=(ONE+D(d['inflation'])/100)**(D(months)/12)
 balance=D(d['debtBalance']) if d['includeDebt'] else ZERO; note=D(d['debtRate'])/1200 if d['includeDebt'] else ZERO; term=int(d['debtTerm'])
 payment=balance/sum((ONE+note)**(-k) for k in range(1,term+1)) if d['includeDebt'] else ZERO
 branches=[]
 for kind in ['spend','cash','invest']+(['debt'] if d['includeDebt'] else []):
  debt=balance;cash=ZERO;investment=ZERO;interest=ZERO;spent=ZERO;debtpaid=ZERO;contributed=ZERO;growth=ZERO;payoff=None;rows=[]
  for m in range(months+1):
   available=initial if m==0 else monthly
   regular=ZERO if m==0 else payment
   budget=regular+available
   charge=ZERO if m==0 else debt*note
   debt+=charge
   paid=min(debt,regular+(available if kind=='debt' else ZERO))
   debt-=paid
   if abs(debt)<D('1e-50'):debt=ZERO
   spend=available if kind=='spend' else ZERO
   cc=available if kind=='cash' else ZERO
   ic=budget-paid-spend-cc
   cg=ZERO if m==0 else cash*cr;ig=ZERO if m==0 else investment*ir
   cash+=cg+cc;investment+=ig+ic
   if d['includeDebt'] and payoff is None and debt==0:payoff=m
   interest+=charge;spent+=spend;debtpaid+=paid;contributed+=cc+ic;growth+=cg+ig
   rows.append(dict(month=m,budget=budget,spent=spend,debtPaid=paid,interest=charge,debt=debt,cashContribution=cc,investmentContribution=ic,cashGrowth=cg,investmentGrowth=ig,cash=cash,investment=investment,assets=cash+investment,net=cash+investment-debt))
  net=cash+investment-debt
  # Keep every short row; sample long conditioning sweeps and retain independent totals.
  if months>120:
   rows=[r for r in rows if r['month'] in (0,1,months) or r['month']%30==0 or (payoff is not None and abs(r['month']-payoff)<=1)]
  branches.append(dict(kind=kind,rows=rows,assets=cash+investment,cash=cash,investment=investment,net=net,realNet=net/price,debt=debt,interest=interest,spent=spent,debtPaid=debtpaid,contributed=contributed,growth=growth,payoffMonth=payoff))
 resources=initial+monthly*months;foregone=branches[2]['net']-branches[0]['net']
 return dict(branches=branches,resources=resources,budget=initial+(payment+monthly)*months,payment=payment,foregone=foregone,foregoneGrowth=foregone-resources,realForegone=foregone/price)

op=[]
for debt in [False,True]:
 for initial,monthly,horizon in [(1000,0,60),(100,100,12),(0,150,24),(600,100,12),(2000,50,18),(150,0,0),(0,0,36)]:
  for investment,cash,inflation,note,term in [(0,0,0,0,12),(5,2,3,6,24),(-8,-1,-2,18,36)]:
   draft=dict(initial=str(initial),monthly=str(monthly),months=str(horizon),investmentReturn=str(investment),cashReturn=str(cash),inflation=str(inflation),includeDebt=debt,debtBalance='1200',debtRate=str(note),debtTerm=str(term))
   op.append(dict(draft=draft,expected=opportunity(draft)))
# include higher-rate known-term edge, early pay, no extras and longer horizon
for note,term in [(100,600),(25,360),(0,600),('0.0000001',600)]:
 for initial in [0,1,1200,2000]:
  draft=dict(initial=str(initial),monthly='0',months=str(term),investmentReturn='0',cashReturn='0',inflation='0',includeDebt=True,debtBalance='1200',debtRate=str(note),debtTerm=str(term))
  op.append(dict(draft=draft,expected=opportunity(draft)))

def timeline(pv,pmt,annual,cadence,n,timing):
 rate=(1+annual)**(ONE/cadence)-1;balance=pv;rows=[]
 for k in range(1,n+1):
  opening=balance;growth=(opening+pmt if timing=='beginning' else opening)*rate;balance=opening+growth+pmt
  if balance<0 and abs(balance)<D('1e-50'):balance=ZERO
  rows.append(dict(period=k,opening=opening,payment=pmt,growth=growth,closing=balance))
 return balance,rows

tvm=[]
for cadence,n in [(1,5),(12,12),(12,60),(1,0)]:
 for annual in ['0','0.05','-0.05','0.0000000001','0.25']:
  for timing in ['end','beginning']:
   for pmt in ['0','100','-10']:
    pv=D(1000);a=D(annual);p=D(pmt);ending,rows=timeline(pv,p,a,cadence,n,timing)
    if any(r['closing']<0 for r in rows):continue
    # target is the independently computed FV; decimal -> float at input precision
    draft=dict(mode='fv',pv='1000',fv=str(ending),pmt=pmt,annual=str(a*100),periods=str(n),cadence='monthly' if cadence==12 else 'annual',timing=timing,direction='at-least')
    modes=['fv','pv']+(['pmt'] if n else [])+(['rate'] if n and p>=0 else [])
    for mode in modes:
     tvm.append(dict(draft={**draft,'mode':mode},expected=dict(pv=pv,fv=ending,pmt=p,annual=a,periods=n,rows=rows,growth=sum((r['growth'] for r in rows),ZERO))))
# Whole-period crossing from an independently enumerated trajectory
for cadence,annual,pmt,timing,direction,target in [(12,'0','100','end','at-least','1550'),(1,'0','-100','end','at-most','550'),(12,'0.06','25','beginning','at-least','1800'),(1,'-0.1','0','end','at-most','800'),(12,'0','0','end','at-least','1000')]:
 pv=D(1000);p=D(pmt);a=D(annual);target=D(target);ending,rows=timeline(pv,p,a,cadence,50 if cadence==1 else 120,timing)
 predicate=lambda b: b>=target if direction=='at-least' else b<=target
 idx=0 if predicate(pv) else next(r['period'] for r in rows if predicate(r['closing']))
 rows=rows[:idx];end=pv if not rows else rows[-1]['closing']
 tvm.append(dict(draft=dict(mode='term',pv='1000',fv=str(target),pmt=pmt,annual=str(a*100),periods='50' if cadence==1 else '120',cadence='monthly' if cadence==12 else 'annual',timing=timing,direction=direction),expected=dict(pv=pv,fv=end,pmt=p,annual=a,periods=idx,rows=rows,growth=sum((r['growth'] for r in rows),ZERO))))
out=Path(__file__).with_name('finance-d1-oracles.json');out.write_text(json.dumps(serial(dict(opportunity=op,tvm=tvm)),separators=(',',':'))+'\n')
print(len(op),'opportunity cases',sum(len(b['rows']) for c in op for b in c['expected']['branches']),'branch rows;',len(tvm),'TVM cases',sum(len(c['expected']['rows']) for c in tvm),'period rows')
