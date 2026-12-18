"""Independent Decimal expectations. Does not call the production engines."""
from decimal import Decimal as D, getcontext
from pathlib import Path
import json
getcontext().prec = 70
FREQUENCIES = (1, 2, 4, 12, 52, 365)
CAP = D('1000000000000')

def as_decimal(value):
    return D(str(value))

def serial(value):
    if isinstance(value, D):
        return str(value)
    raise TypeError(type(value))

deposits = []
for mode, values in [('nominal', ['0', '0.00000001', '5', '12', '100']), ('effective', ['0', '0.00000001', '5', '12.682503013196972', '200'])]:
    for rate in values:
        for frequency in FREQUENCIES:
            m = D(frequency)
            entered = D(rate) / 100
            nominal = entered if mode == 'nominal' else m * ((1+entered)**(1/m)-1)
            periodic = nominal/m
            effective = (1+periodic)**m-1
            deposit = D('12345.67')
            ending = deposit * (1+effective)
            comparison = [{'frequency':f,'effective':(1+nominal/D(f))**f-1,'ending':deposit*(1+nominal/D(f))**f} for f in FREQUENCIES]
            deposits.append({'draft':{'mode':mode,mode:rate,'frequency':str(frequency),'deposit':str(deposit)},'expected':{'nominal':nominal,'effective':effective,'periodic':periodic,'ending':ending,'interest':ending-deposit,'comparison':comparison}})

def discount_sum(payment, months, rate):
    # Direct geometric accumulation, independent from production log/expm1 formula.
    factor = D(1)/(1+rate)
    discount = factor
    pv = D(0)
    for _ in range(months):
        pv += payment*discount
        discount *= factor
    return pv

loans=[]
for amount, fee, months, payment in [('1200','0',12,'100'),('1200','60',12,'100'),('1200','60',12,'105'),('20000','500',60,'400'),('20000','500',60,'450'),('1000','10',1,'1100'),('10000','0',600,'16.666666667'),('0.01','0',1,'0.02'),('100000000','0',1,'100000000'),('100000','1000',360,'600'),('10000','250',24,'600'),('50000','0',120,'600'),('100','0',1,'100.00000001')]:
    for placement in ['cash','financed']:
        a,f,p = map(D,(amount,fee,payment))
        net = a-f if placement=='cash' else a
        balance = a+f if placement=='financed' else a
        if p*months < balance or net <= 0 or discount_sum(p,months,D(1)) > net: continue
        lo,hi=D(0),D(1)
        if p*months==net: yield_rate=D(0)
        else:
            for _ in range(180):
                mid=(lo+hi)/2
                if discount_sum(p,months,mid)>net: lo=mid
                else: hi=mid
            yield_rate=(lo+hi)/2
        loans.append({'draft':{'mode':'loan','proceeds':amount,'fee':fee,'placement':placement,'months':str(months),'payment':payment},'expected':{'net':net,'balance':balance,'monthly':yield_rate,'nominal':12*yield_rate,'effective':(1+yield_rate)**12-1,'total':p*months,'cost':p*months-net}})

real=[]
for mode in ['return','purchasing','required']:
    for inflation in ['-10','0','3','10']:
        for years in ['0','1','10','50']:
            for rate in (['-5','0','6'] if mode!='purchasing' else ['0']):
                amount=D('10000'); inf=D(inflation)/100; target=D(rate)/100; spread=D('0.02'); n=D(years)*12
                nominal=(1+target)*(1+inf)-1 if mode=='required' else target if mode=='return' else D(0)
                rr=(1+nominal)/(1+inf)-1
                rows=[]
                for m in range(int(n)+1):
                    nominal_amount=amount*(1+nominal)**(D(m)/12)
                    power=nominal_amount/(1+inf)**(D(m)/12)
                    rows.append({'month':m,'nominal':nominal_amount,'real':power})
                target_future=amount*(1+inf)**D(years)
                if max(rows[-1]['nominal'],rows[-1]['real'],target_future)>CAP: continue
                scenarios=[]
                for inf2 in [max(D('-.99'),inf-spread),inf,min(D(1),inf+spread)]:
                    power=rows[-1]['nominal']/(1+inf2)**D(years)
                    scenarios.append({'inflation':inf2,'real':(1+nominal)/(1+inf2)-1,'power':power if power<=CAP else None})
                # Keep a compact, independent selection of dates including start, 1st month, midpoint and end.
                points=sorted(set([0,min(1,int(n)),int(n)//2,int(n)]))
                real.append({'draft':{'mode':mode,'amount':str(amount),'years':years,'nominal':rate,'targetReal':rate,'inflation':inflation,'spread':'2'},'expected':{'nominal':nominal,'real':rr,'ending':rows[-1]['nominal'],'power':rows[-1]['real'],'targetFuture':target_future,'scenarios':scenarios,'points':[rows[m] for m in points]}})
file=Path(__file__).with_name('finance-c1-oracles.json')
file.write_text(json.dumps({'precision':getcontext().prec,'deposits':deposits,'loans':loans,'real':real},default=serial,separators=(',',':'))+'\n',encoding='utf8')
print(f'{len(deposits)} deposit conversions; {len(loans)} equal-payment yields; {len(real)} real projections; {sum(len(r["expected"]["points"]) for r in real)} independent dated values; {sum(len(r["expected"]["scenarios"]) for r in real)} scenarios')
