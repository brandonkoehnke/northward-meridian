"""Independent decimal, exact rational and Python civil-date reference cases."""
from decimal import Decimal as D, localcontext
from fractions import Fraction as Q
from datetime import date, timedelta
from pathlib import Path
import json
cases=[]
slugs=['investment-fee-impact-calculator','annualized-investment-return-calculator','dividend-reinvestment-calculator','net-present-value-payback-calculator','portfolio-allocation-rebalance-calculator','fixed-rate-bond-price-yield-calculator','engineering-unit-conversion-workbench','dimensional-analysis-checker','date-elapsed-time-calculator','fuel-economy-consumption-converter']
def add(k,name,inputs,expected):
    cases.append(dict(slug=slugs[k],name=name,overrides={a:str(b) for a,b in inputs.items()},expected=None if expected is None else {a:float(b) if isinstance(b,(D,Q)) else b for a,b in expected.items()}))
def bad(k,items):
    for name,overrides in items: add(k,name,overrides,None)
with localcontext() as ctx:
    ctx.prec=60
    for initial,deposit,rate,fa,fb,years in [(10000,0,10,0,1,1),(10000,1000,7,.25,1,30),(1000,50,-20,0,2,4),(0,100,0,5,2,3),(100,0,-100,1,2,2),(100,20,10,100,100,4),(12345.67,321.45,4,.1,.8,20),(100,0,0,0,0,100),(100,0,0,10,0,1),(100,20,100,0,10,10)]:
        def path(f):
            b=D(str(initial)); fees=D(0); g=1+D(str(rate))/100; fee=D(str(f))/100
            for _ in range(years):
                charge=b*g*fee; fees+=charge; b=b*g-charge+D(str(deposit))
            return b,fees
        z,_=path(0);a,af=path(fa);b,bf=path(fb)
        add(0,f'{initial}/{deposit}/{rate}/{fa}/{fb}/{years}',dict(initial=initial,deposit=deposit,growth=rate,feeA=fa,feeB=fb,years=years),{'Ending balance scenario A':a,'Ending balance scenario B':b,'Ending balance without fees':z,'Fees paid A':af,'Fees paid B':bf,'Balance drag A':z-a,'Balance drag B':z-b,'Foregone growth A':z-a-af,'Foregone growth B':z-b-bf})
    bad(0,[('negative balance',{'initial':-1}),('negative fee',{'feeB':-1}),('fractional year',{'years':1.2}),('excess loss',{'growth':-101}),('empty',{'initial':''})])
    for start,end,years in [(1000,1210,2),(1000,0,1),(1000,1000,10),(1000,500,4),(1000,5000,10),(1000,1010,.5),(1000,1000.0001,1),(1,1000,200)]:
        s,e,t=map(lambda v:D(str(v)),[start,end,years]); rate=-100 if not e else ((e/s)**(1/t)-1)*100
        add(1,f'{start}/{end}/{years}',dict(start=start,end=end,years=years),{'Annualized return':rate,'Total return':(e/s-1)*100})
    for rate,years in [(10,2),(-10,3),(0,4),(-100,2),(100,5),(.001,50)]:
        end=D(1000)*(1+D(str(rate))/100)**years;add(1,f'ending {rate}/{years}',dict(mode='end',rate=rate,years=years),{'Ending value':end})
        if rate not in (0,-100):add(1,f'inverse {rate}/{years}',dict(mode='years',rate=rate,end=str(end)),{'Elapsed years':years})
    bad(1,[('zero initial',{'start':0}),('zero time',{'years':0}),('nonunique time',{'mode':'years','rate':0,'end':1000}),('impossible time',{'mode':'years','rate':10,'end':500}),('total loss inverse',{'mode':'years','rate':-100,'end':0}),('empty',{'start':''})])
    for shares,ds,ps,mode,final in [(100,[1],[20],'fractional',20),(100,[1,1],[20,25],'fractional',25),(100,[.29],[1],'whole',1),(5,[1,2],[3,4],'whole',4),(10,[0,1],[20,30],'whole',30),(100,[1,1],[20,20],'whole',30),(1,[1],[3],'fractional',0),(3,[.01,.02],[.03,.04],'whole',.05)]:
        init=Q(str(shares));s=init;cash=Q(0);only=Q(0)
        for d,p in zip(ds,ps):
            d,p=Q(str(d)),Q(str(p)); proceeds=s*d; a=proceeds/p
            if mode=='whole': a=a.numerator//a.denominator;cash+=proceeds-a*p
            s+=a;only+=init*d
        f=Q(str(final));add(2,f'{shares}/{ds}/{ps}/{mode}',dict(shares=shares,dividends=','.join(map(str,ds)),prices=','.join(map(str,ps)),mode=mode,finalPrice=final),{'Reinvested share count':s,'Cash retained with reinvestment':cash,'Cash-only distributions':only,'Reinvested ending value':s*f+cash,'Cash-only ending value':init*f+only})
    bad(2,[('mismatch',{'dividends':'1,2'}),('zero price',{'prices':0}),('negative dividend',{'dividends':-1}),('fractional initial whole',{'shares':1.5,'mode':'whole'}),('whole price precision',{'mode':'whole','prices':'.0000001'}),('empty',{'shares':''})])
    for flows,rate in [([-100,60,60],10),([-100,110],10),([-100,100],0),([-100,100,-10],0),([-100,99],0),([-100,50,0,100],-5),([-100,0,0],100),([-100,200,-100,20],5),([-1,1],-50),([-1000,100,200,300,400],2.5)]:
        values=[D(str(v))/(1+D(str(rate))/100)**i for i,v in enumerate(flows)];cums=[sum(values[:i+1]) for i in range(len(values))];cross=next((i for i,v in enumerate(cums) if i and v>=0),None);status='Not reached' if cross is None else 'Temporary crossing; later negative' if any(v<0 for v in cums[cross+1:]) else 'Nonnegative through entered horizon';add(3,f'{flows}/{rate}',dict(flows=','.join(map(str,flows)),rate=rate),{'Net present value':cums[-1],'First discounted payback period':cross if cross is not None else 'Not reached','Payback status':status})
    bad(3,[('initial not negative',{'flows':'0,100'}),('single flow',{'flows':'-100'}),('invalid rate',{'rate':-100}),('bad token',{'flows':'-100,,100'}),('empty',{'flows':''})])
    for amounts,weights,added in [([800,200],[60,40],0),([800,200],[60,40],100),([0,0,0],[33.33,33.33,33.34],.01),([.01,.01],[50,50],.01),([0,100],[0,100],0),([0,0],[50,50],100),([100,0],[0,100],0),([999999999.99,999999999.99],[33.33,66.67],.01)]:
        a=[int(D(str(v))*100) for v in amounts];cash=int(D(str(added))*100);total=sum(a)+cash;raw=[Q(str(w))*total/100 for w in weights];targets=[x.numerator//x.denominator for x in raw];order=sorted(range(len(raw)),key=lambda j:(-(raw[j]-targets[j]),j));
        for j in order[:total-sum(targets)]: targets[j]+=1
        d=[t-x for t,x in zip(targets,a)];add(4,f'{amounts}/{weights}/{added}',dict(amounts=','.join(map(str,amounts)),weights=','.join(map(str,weights)),cash=added),{'Portfolio including added cash':Q(total,100),'Total increases':Q(sum(x for x in d if x>0),100),'Total decreases':Q(-sum(x for x in d if x<0),100),'Net increase':Q(cash,100),'Assets requiring decreases':sum(x<0 for x in d)})
    bad(4,[('weight total',{'weights':'60,39.99'}),('weight precision',{'weights':'60.001,39.999'}),('amount precision',{'amounts':'1.001,2'}),('negative',{'amounts':'-1,2'}),('no assets',{'amounts':'0,0'}),('mismatch',{'weights':'100'}),('empty',{'amounts':''})])
    for coupon,f,periods,y in [(5,1,3,5),(5,2,10,7),(5,2,10,3),(0,1,10,5),(0,1,2,-10),(5,4,12,0),(5,1,100,.01),(10,2,50,20),(0,1,400,-50),(5,4,1,1000)]:
        r=D(str(y))/f/100;c=D(1000)*D(coupon)/f/100;price=sum(c/(1+r)**t for t in range(1,periods+1))+D(1000)/(1+r)**periods;args=dict(coupon=coupon,freq=f,periods=periods,yield_=y);args['yield']=args.pop('yield_');add(5,f'price {coupon}/{f}/{periods}/{y}',args,{'Bond price':price,'Coupon per payment':c,'Nominal annual yield':y,'Effective annual yield':((1+r)**f-1)*100})
        if D('0.000001')<price<D('1e12') and -50<y<1000: add(5,f'yield {coupon}/{f}/{periods}/{y}',dict(mode='yield',coupon=coupon,freq=f,periods=periods,price=str(price)),{'Nominal annual yield':y,'Bond price':price})
    bad(5,[('invalid frequency',{'freq':12}),('zero periods',{'periods':0}),('negative coupon',{'coupon':-1}),('zero price',{'mode':'yield','price':0}),('unbracketed price',{'mode':'yield','price':1e12}),('empty',{'face':''}),('underflow',{'coupon':0,'periods':400,'yield':1000})])
    for group,fr,to,value,want in [('length','in','mm',1,D('25.4')),('length','mi','km',1,D('1.609344')),('area','ft2','m2',1,D('.09290304')),('volume','usgal','L',1,D('3.785411784')),('volume','impgal','L',1,D('4.54609')),('mass','lb','kg',1,D('.45359237')),('force','lbf','N',1,D('4.4482216152605')),('pressure','psi','Pa',1,D('4.4482216152605')/D('.0254')**2),('energy','kWh','J',1,3600000),('power','hp','W',1,D('745.69987158227022')),('torque','lbfft','Nm',1,D('4.4482216152605')*D('.3048')),('flow','usgpm','Lmin',1,D('3.785411784')),('speed','mph','kmh',60,D('96.56064')),('absolute','F','C',32,0),('absolute','C','K',-273.15,0),('absolute','C','F',100,212),('difference','dF','dK',18,10),('difference','dC','dF',-10,-18),('length','m','m',-1,-1)]:add(6,f'{value} {fr} to {to}',{'group':group,group+'From':fr,group+'To':to,'value':value},{'Converted value':want})
    bad(6,[('invalid group',{'group':'money'}),('wrong quantity',{'lengthTo':'kg'}),('below absolute zero',{'group':'absolute','absoluteFrom':'C','value':-274}),('empty',{'value':''})])
    for a,b,match in [('kg m s^-2','N',True),('kg m^2 s^-2','N',False),('Pa m^2','N',True),('V A','W',True),('V A^-1','ohm',True),('F V','C',True),('H A s^-1','V',True),('J s^-1','W',True),('kg kg^-1','one',True),('rad','one',True),('mol m^-3','kg m^-3',False),('T m^2','V s',True)]:add(7,f'{a} vs {b}',dict(left=a,right=b),{'Dimension comparison':'Dimensions match' if match else 'Dimensions differ'})
    bad(7,[('invalid symbol',{'left':'xyz'}),('operator',{'left':'kg*m/s^2'}),('exponent too large',{'left':'m^13'}),('fractional exponent',{'left':'m^0.5'}),('affine',{'left':'degC'}),('empty',{'left':''})])
    for a,b in [('2024-02-28','2024-03-01'),('1900-02-28','1900-03-01'),('2000-02-28','2000-03-01'),('2026-11-01','2026-11-02'),('2026-03-08','2026-03-09'),('2026-12-22','2026-12-22'),('2024-03-01','2024-02-28'),('0001-01-01','9999-12-31'),('0099-12-31','0100-01-01')]:
        d=(date.fromisoformat(b)-date.fromisoformat(a)).days;add(8,f'{a}/{b}',dict(start=a,end=b),{'Signed elapsed days':d,'Absolute elapsed days':abs(d),'Inclusive calendar dates':abs(d)+1,'End date':b})
    for a,d in [('2024-02-28',1),('2024-03-01',-1),('2026-12-31',1),('2000-02-28',2),('0001-01-02',-1),('9999-12-30',1)]:add(8,f'add {a}/{d}',dict(mode='add',start=a,days=d),{'End date':(date.fromisoformat(a)+timedelta(days=d)).isoformat(),'Signed elapsed days':d})
    bad(8,[('invalid leap',{'start':'1900-02-29'}),('invalid day',{'end':'2026-02-30'}),('year zero',{'start':'0000-01-01'}),('bad format',{'start':'2026-1-01'}),('beyond range',{'mode':'add','start':'9999-12-31','days':1}),('empty',{'start':''})])
    mile=D('1.609344');us=D('3.785411784');imp=D('4.54609')
    for unit,e,d,du in [('usmpg',25,100,'mi'),('impmpg',25,100,'mi'),('l100',8,200,'km'),('kml',10,200,'km'),('usmpg',50,0,'mi'),('usmpg',5,1000,'mi'),('impmpg',50,500,'km'),('kml',.001,1,'km'),('l100',.01,100,'mi')]:
        v=D(str(e));k={'usmpg':v*mile/us,'impmpg':v*mile/imp,'l100':100/v,'kml':v}[unit];fuel=D(d)*(mile if du=='mi' else 1)/k;add(9,f'{unit}/{e}/{d}/{du}',dict(unit=unit,economy=e,distance=d,distanceUnit=du),{'US fuel economy':k*us/mile,'Imperial fuel economy':k*imp/mile,'Fuel economy':k,'Fuel consumption':100/k,'Trip fuel':fuel,'Trip fuel in US gallons':fuel/us,'Trip fuel in Imperial gallons':fuel/imp})
    bad(9,[('zero economy',{'economy':0}),('negative economy',{'economy':-1}),('negative distance',{'distance':-1}),('unknown gallon',{'unit':'mpg'}),('empty',{'economy':''})])
Path(__file__).with_name('f-oracles.json').write_text(json.dumps({'schema':1,'cases':cases},indent=2)+'\n')
print(len(cases))
