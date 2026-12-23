"""Independent B qualification fixtures: Decimal, Fraction, SciPy, NumPy and analytic checks.
Requires scipy/numpy only to regenerate; committed JSON is consumed by native Node tests.
"""
from pathlib import Path
from decimal import Decimal, localcontext, ROUND_HALF_UP
from fractions import Fraction
import json, math
import numpy as np
from scipy import stats
from scipy.interpolate import RegularGridInterpolator
from scipy.stats import binomtest
from statistics import mean, median, variance, pvariance

root=Path(__file__).parent
plan=json.loads((root/'plan.json').read_text())
slugs=[p['slug'] for p in plan['products'][:14]]
cases=[]
def case(i,name,overrides,expected):
    cases.append(dict(slug=slugs[i-1],name=name,overrides={k:str(v) for k,v in overrides.items()},expected=expected))
def invalid(i,name,overrides):case(i,name,overrides,None)
# F2-01: direct rational calculations and direction reversal.
case(1,'default positive change',{}, {'Percent change':25,'Absolute change':20})
case(1,'decrease',{'old':100,'next':80},{'Percent change':-20,'Absolute change':-20})
case(1,'symmetric difference',{'mode':'difference'},{'Percent difference':float(Fraction(200,9))})
case(1,'swapped symmetric difference',{'mode':'difference','old':100,'next':80},{'Percent difference':float(Fraction(200,9))})
case(1,'opposite signed values',{'mode':'difference','old':-5,'next':10},{'Percent difference':200})
case(1,'percentage points',{'mode':'points','old':20,'next':25},{'Percentage-point change':5})
case(1,'reverse increase',{'mode':'reverse'},{'Starting value':80})
case(1,'reverse decrease',{'mode':'reverse','next':80,'rate':-20},{'Starting value':100})
for name,ov in [('zero baseline',{'old':0}),('negative baseline',{'old':-2}),('both zero symmetric',{'mode':'difference','old':0,'next':0}),('reverse total loss',{'mode':'reverse','rate':-100}),('reverse zero ending',{'mode':'reverse','next':0}),('empty',{'old':''})]:invalid(1,name,ov)
# F2-02: gcd, four terms, weighted allocation, both directions.
case(2,'default reduced ratio',{}, {'Reduced ratio':'3:4','Decimal ratio':.75})
case(2,'zero numerator',{'a':0},{'Reduced ratio':'0:1','Decimal ratio':0})
case(2,'coprime',{'a':17,'b':29},{'Reduced ratio':'17:29','Decimal ratio':17/29})
for term,value in [('a',3),('b',4),('c',30),('d',40)]:case(2,'solve '+term,{'mode':'solve-'+term},{'Solved term':value})
case(2,'allocate',{'mode':'allocate'},{'Allocated total':70,'First allocation':30,'Weight total':7})
case(2,'noninteger allocation',{'mode':'allocate','total':1,'weights':'1,1,1'},{'First allocation':1/3})
case(2,'zero-weight part',{'mode':'allocate','weights':'0,3'},{'First allocation':0})
case(2,'scale forward',{'mode':'scale'},{'Converted length':100})
case(2,'scale inverse',{'mode':'scale','direction':'draw','length':100},{'Converted length':2})
for name,ov in [('noninteger',{'a':1.5}),('zero denominator',{'b':0}),('nonunique denominator',{'mode':'solve-d','sa':0,'sc':0}),('invalid denominator',{'mode':'solve-a','sb':0}),('zero weights',{'mode':'allocate','weights':'0,0'}),('negative weight',{'mode':'allocate','weights':'1,-2'}),('empty',{'a':''})]:
    # b is hidden when solving a? sb is visible. The fourth term d is visible.
    invalid(2,name,ov)
# F2-03 weighted averages, feasibility and zero weights.
case(3,'default',{}, {'Weighted average':85,'Total weight':4})
case(3,'rescaled weights',{'weights':'25,75'},{'Weighted average':85,'Total weight':100})
case(3,'zero weight',{'weights':'0,1'},{'Weighted average':90})
case(3,'target',{'mode':'target'},{'Required remaining score':85,'Target feasibility':'Within 0–100'})
case(3,'impossible target',{'mode':'target','target':100},{'Required remaining score':130,'Target feasibility':'Above 100; target unreachable'})
case(3,'target already reached',{'mode':'target','target':40},{'Required remaining score':-50,'Target feasibility':'Already attainable at zero'})
case(3,'signed observations',{'values':'-2,4','weights':'3,1'},{'Weighted average':-.5})
for name,ov in [('length mismatch',{'weights':'1'}),('negative weight',{'weights':'1,-1'}),('zero total',{'weights':'0,0'}),('invalid list',{'values':'70,,90'}),('out of grade range',{'mode':'target','values':'70,110'}),('empty',{'values':''})]:invalid(3,name,ov)
# F2-04 independent scipy rectangular interpolator.
case(4,'default linear',{}, {'Interpolated value':2.5,'x fraction':.25,'Domain status':'Inside interval'})
for x,y in [(0,0),(1,1),(.25,.5),(.3,.7),(1.5,.25),(-.5,2)]:
    z=RegularGridInterpolator(([0,1],[0,1]),np.array([[0,20],[10,30]]),bounds_error=False,fill_value=None)([[x,y]])[0]
    case(4,f'bilinear {x},{y}',{'mode':'bilinear','x':x,'y':y,'outside':'allow'},{'Interpolated value':float(z),'x fraction':x,'y fraction':y,'Domain status':'Inside interval' if 0<=x<=1 and 0<=y<=1 else 'Extrapolation'})
case(4,'nonplanar bilinear',{'mode':'bilinear','v00':0,'v10':0,'v01':0,'v11':16},{'Interpolated value':2})
for name,ov in [('coincident x',{'x1':0}),('coincident y',{'mode':'bilinear','y1':0}),('outside rejected',{'x':2}),('empty',{'x':''})]:invalid(4,name,ov)
# F2-05 exact Decimal independent rounding. Use normalized scientific coefficient for exact count.
case(5,'default',{}, {'Stated significant figures':'4','Rounded decimal':'0.00456','Scientific notation':'4.56e-3'})
for value,k in [('9.995',3),('-2.25',2),('92.85',3),('0.00009995',3),('1.25e-50',2),('9.999e99',2),('12345678901234567890123456789',15),('100.0',3),('1.00e2',3),('12.345',6),('0.001050',3)]:
    with localcontext() as c:
        c.prec=200
        x=Decimal(value);rounded=x.quantize(Decimal(1).scaleb(x.adjusted()-k+1),rounding=ROUND_HALF_UP)
        power=rounded.adjusted();coefficient=rounded.scaleb(-power).quantize(Decimal(1).scaleb(-(k-1)))
        # The rounding carry can change the exponent and the decimal precision.
        fixed=rounded.quantize(Decimal(1).scaleb(power-k+1))
        case(5,f'{value} to {k}',{'value':value,'digits':k},{'Rounded decimal':format(fixed,'f'),'Scientific notation':format(coefficient,'f')+'e'+str(power)})
case(5,'ambiguous bare integer',{'value':'1200'},{'Stated significant figures':'2–4 (ambiguous)'})
case(5,'zero no inferred precision',{'value':'0.00'},{'Stated significant figures':'Zero: not inferred','Scientific notation':'0.00e0'})
for name,ov in [('bad exponent',{'value':'1e101'}),('bad syntax',{'value':'1,000'}),('invalid precision',{'digits':0}),('empty',{'value':''})]:invalid(5,name,ov)
# F2-06 known Pythagorean/equilateral cases and independent trig.
case(6,'default 3-4-5',{}, {'Area':6,'Perimeter':12,'Angle C':90,'Angle A':math.degrees(math.asin(.6)),'Angle B':math.degrees(math.asin(.8))})
case(6,'right mode',{'mode':'right','a':5,'b':12},{'Area':30,'Side c':13,'Angle C':90})
case(6,'equilateral SAS',{'mode':'sas','b':2,'c':2,'A':60},{'Side a':2,'Area':math.sqrt(3),'Angle B':60,'Angle C':60})
case(6,'ASA equilateral',{'mode':'asa','c':2,'A':60,'B':60},{'Side a':2,'Side b':2,'Area':math.sqrt(3)})
case(6,'AAS 30-60-90',{'mode':'aas','a':2,'A':30,'B':60},{'Side b':2*math.sqrt(3),'Side c':4,'Area':2*math.sqrt(3),'Angle C':90})
case(6,'radians',{'angleUnit':'rad'},{'Angle C':math.pi/2})
case(6,'right-angle SAS radians',{'mode':'sas','angleUnit':'rad','b':3,'c':4,'A':math.pi/2},{'Side a':5,'Area':6})
for name,ov in [('triangle inequality',{'c':8}),('degenerate',{'c':7}),('angles sum',{'mode':'asa','A':100,'B':80}),('near degenerate',{'a':1,'b':1,'c':1e-9}),('empty',{'a':''})]:invalid(6,name,ov)
# F2-07 shape modes and exact unit conversions.
case(7,'default cylinder',{}, {'Volume':12*math.pi,'Surface area':20*math.pi})
case(7,'open cylinder',{'surface':'one'},{'Volume':12*math.pi,'Surface area':16*math.pi})
case(7,'lateral cylinder',{'surface':'none'},{'Surface area':12*math.pi})
case(7,'rectangle',{'shape':'rectangle'},{'Area':6,'Perimeter':10})
case(7,'circle',{'shape':'circle'},{'Area':4*math.pi,'Circumference':4*math.pi})
case(7,'box',{'shape':'box'},{'Volume':18,'Surface area':42})
case(7,'open box',{'shape':'box','surface':'one'},{'Surface area':36})
case(7,'sphere',{'shape':'sphere'},{'Volume':32*math.pi/3,'Surface area':16*math.pi})
case(7,'cone',{'shape':'cone','r':3,'h':4},{'Volume':12*math.pi,'Surface area':24*math.pi,'Slant height':5})
case(7,'open cone',{'shape':'cone','coneSurface':'open','r':3,'h':4},{'Surface area':15*math.pi})
case(7,'unit-power conversion',{'inputUnit':'ft','outputUnit':'in','shape':'box','l':1,'w':1,'h':1},{'Volume':1728,'Surface area':864})
case(7,'metric conversion',{'inputUnit':'cm','outputUnit':'m','shape':'rectangle','l':100,'w':100},{'Area':1,'Perimeter':4})
for name,ov in [('negative radius',{'r':-1}),('zero height',{'h':0}),('empty',{'r':''})]:invalid(7,name,ov)
# F2-08 independently solve systems by numpy.linalg.solve.
case(8,'default two-variable',{}, {'Solution status':'Unique numerical solution','x':3,'y':1,'Maximum relative residual':0})
case(8,'three variable defaults',{'size':'3'},{'x':3,'y':1,'z':4})
for rows in [[[0,1,3],[2,1,7]],[[1,3,2,11],[2,1,1,8],[3,-1,4,16]],[[1e-8,2e-8,5e-8],[3,2,7]]]:
    n=len(rows);x=np.linalg.solve(np.array(rows)[:,:n],np.array(rows)[:,n]);ov={'size':n};keys=['row1','row2'] if n==2 else ['three1','three2','row3'];ov.update({k:','.join(map(str,r)) for k,r in zip(keys,rows)})
    case(8,'independent system '+str(rows),ov,{'Solution status':'Unique numerical solution',**dict(zip(['x','y','z'],map(float,x)))})
case(8,'nonunique',{'row1':'1,1,2','row2':'2,2,4'},{'Solution status':'Nonunique system (within numerical tolerance)','Coefficient rank':1})
case(8,'inconsistent',{'row1':'1,1,2','row2':'2,2,5'},{'Solution status':'Inconsistent system'})
case(8,'ill-conditioned',{'row1':'1,1,2','row2':'1,1.00000000001,2.00000000001'},{'Solution status':'Ill-conditioned; no reliable unique solution'})
case(8,'zero coefficients nonzero rhs',{'row1':'0,0,1','row2':'0,0,0'},{'Solution status':'Inconsistent system'})
for name,ov in [('bad length',{'row1':'1,2'}),('not expression parser',{'row1':'x+y=2'}),('empty',{'row1':''})]:invalid(8,name,ov)
# F2-09 independent statistics and NumPy type-7 quantile.
for values in [[1,2,3,4],[4,1,-1,7,7],[100000000000,100000000001,100000000002],[3,3,3],[1e12,-1e12,1e-9],[1]]:
    for mode in ['sample','population']:
        v=(variance(values) if mode=='sample' else pvariance(values)) if len(values)>1 or mode=='population' else None
        q1,q3=np.quantile(values,[.25,.75],method='linear');ov={'data':','.join(map(str,values)),'mode':mode}
        case(9,f'{values} {mode}',ov,{'Count':len(values),'Mean':mean(values),'Median':median(values),'Variance':v if v is not None else 'Undefined for one sample','Standard deviation':math.sqrt(v) if v is not None else 'Undefined for one sample','First quartile':float(q1),'Third quartile':float(q3)})
for name,ov in [('empty',{'data':''}),('invalid token',{'data':'1,banana,3'}),('empty field',{'data':'1,,3'}),('trailing delimiter',{'data':'1,2,'}),('underflow',{'data':'1e-999,2'}),('over count',{'data':','.join(['1']*1001)})]:invalid(9,name,ov)
# F2-10 direct hand-calculated values, including negative Cpk.
case(10,'default',{}, {'Cp':5/3,'Cpk':4/3,'Pp':10/9,'Ppk':8/9})
case(10,'centered',{'mean':100},{'Cp':5/3,'Cpk':5/3,'Pp':10/9,'Ppk':10/9})
case(10,'outside',{'mean':112},{'Cpk':-1/3,'Ppk':-2/9,'Mean status':'Outside specification limits'})
case(10,'at limit',{'mean':110},{'Cpk':0,'Ppk':0})
for name,ov in [('reversed limits',{'usl':80}),('zero sigma',{'within':0}),('negative overall sigma',{'overall':-1}),('empty',{'lsl':''})]:invalid(10,name,ov)
# F2-11 t and z against SciPy, Wilson against scipy binomial test method.
for level in [90,95,99]:
    conf=level/100
    for n in [2,3,5,10,25,31,101,1001,10001,100001]:
        q=float(stats.t.ppf((1+conf)/2,n-1));lo,hi=stats.t.interval(conf,n-1,loc=10,scale=2/math.sqrt(n));case(11,f't n={n}, confidence={level}',{'n':n,'confidence':level},{'Critical value':q,'Lower confidence limit':float(lo),'Upper confidence limit':float(hi),'Margin of error':q*2/math.sqrt(n)})
    for n in [1,25,100001]:
        lo,hi=stats.norm.interval(conf,loc=10,scale=2/math.sqrt(n));case(11,f'z n={n}, confidence={level}',{'mode':'z','n':n,'confidence':level},{'Critical value':float(stats.norm.ppf((1+conf)/2)),'Lower confidence limit':float(lo),'Upper confidence limit':float(hi)})
    for n,k in [(1,0),(1,1),(25,0),(25,25),(25,10),(1000,333)]:
        interval=binomtest(k,n).proportion_ci(confidence_level=conf,method='wilson');case(11,f'Wilson {k}/{n} confidence={level}',{'mode':'wilson','n':n,'success':k,'confidence':level},{'Lower confidence limit':interval.low,'Upper confidence limit':interval.high,'Observed proportion':k/n})
for name,ov in [('t n=1',{'n':1}),('too many successes',{'mode':'wilson','success':26}),('fractional successes',{'mode':'wilson','success':1.5}),('zero sigma',{'sd':0}),('empty',{'n':''})]:invalid(11,name,ov)
# F2-12 solve the inequality using independent integer bisection to obtain the first adequate sample.
for level in [90,95,99]:
    z=float(stats.norm.ppf((1+level/100)/2))
    for mode,var,margin,pop in [('proportion',.25,.05,None),('proportion',.25,.05,1000),('proportion',.09,.03,100),('proportion',.25,.001,50),('mean',4,.5,None),('mean',4,.5,500)]:
        def E(n):return z*math.sqrt(var/n)*math.sqrt((pop-n)/(pop-1)) if pop else z*math.sqrt(var/n)
        hi=pop or 10**12;lo=1
        while lo<hi:
            mid=(lo+hi)//2
            if E(mid)<=margin:hi=mid
            else:lo=mid+1
        ov={'mode':mode,'confidence':level,'margin':margin,'populationMode':'finite' if pop else 'large','N':pop or 1000,'p':.1 if var==.09 else .5}
        case(12,f'{mode}, {level}, {margin}, N={pop}',ov,{'Required sample size':lo,'Achieved planning margin':E(lo)})
case(12,'census margin',{'direction':'margin','populationMode':'finite','N':100,'n':100},{'Planning margin of error':0})
for name,ov in [('sample exceeds population',{'direction':'margin','populationMode':'finite','N':100,'n':101}),('zero margin',{'margin':0}),('invalid proportion',{'p':1}),('noninteger N',{'populationMode':'finite','N':2.5}),('empty',{'margin':''})]:invalid(12,name,ov)
# F2-13 SciPy regression and expected residuals.
for x,y in [([1,2,3],[2,4,6]),([1,2,3,4],[6,5,2,1]),([-2,0,1,5],[1,4,2,9]),([1000000001,1000000002,1000000003],[1,2,3]),([1,1,2],[1,2,4])]:
    r=stats.linregress(x,y);case(13,f'OLS {x} {y}',{'x':','.join(map(str,x)),'y':','.join(map(str,y)),'predict':2},{'Slope':r.slope,'Intercept':r.intercept,'Pearson r':r.rvalue,'R squared':r.rvalue**2,'Predicted y':r.intercept+2*r.slope})
case(13,'constant y',{'y':'5,5,5'},{'Slope':0,'Intercept':5,'Pearson r':'Undefined for constant y','R squared':'Undefined for constant y'})
case(13,'default extrapolation',{}, {'Predicted y':8,'Prediction status':'Extrapolation'})
for name,ov in [('constant x',{'x':'1,1,1'}),('mismatch',{'y':'1,2'}),('one observation',{'x':'1','y':'2'}),('empty',{'x':''})]:invalid(13,name,ov)
# F2-14 independent norm from NumPy and signed sensitivities.
for u,c,k in [([3,4],[1,1],2),([1,2,3],[-2,3,0],1.96),([0,0],[1,-1],2),([1e-9,1e5],[2,.0001],3)]:
    v=float(np.linalg.norm(np.array(u)*np.array(c)));case(14,f'RSS {u} {c}',{'uncertainties':','.join(map(str,u)),'sensitivity':','.join(map(str,c)),'coverage':k},{'Combined standard uncertainty':v,'Expanded uncertainty':v*k})
for name,ov in [('negative uncertainty',{'uncertainties':'-1,2'}),('mismatch',{'sensitivity':'1'}),('correlation unknown',{'independent':'no'}),('zero factor',{'coverage':0}),('empty',{'uncertainties':''})]:invalid(14,name,ov)
(root/'b-oracles.json').write_text(json.dumps({'generator':'Decimal/ROUND_HALF_UP, rational hand checks, SciPy 1.17 stats/interpolation, NumPy solve/norm/quantile, Python statistics','cases':cases},ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')
print(f'{len(cases)} independently specified cases across {len(slugs)} products')
