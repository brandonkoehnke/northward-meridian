"""Independent C model oracles. Requires SciPy; optional developer regeneration only.
Expected values use force balance, virtual work integrals and high precision decimal
reference calculations. No production modules or UI formatting are imported.
"""
import json
from pathlib import Path
from decimal import Decimal as D
from math import pi, sin
from scipy.integrate import quad

cases=[]
def add(slug,name,overrides,expected,**extra):
    cases.append(dict(slug=slug,name=name,overrides={k:str(v) for k,v in overrides.items()},expected=expected,**extra))
def bad(slug,**kw):
    for name,overrides in kw.items(): add(slug,name,overrides,None)
def dec(v):return D(str(v))

def axial(mode='load',force=1000,area=100,length=1000,modulus=200,extension=.05):
    F,A,L,E,delta=map(dec,(force,area,length,modulus,extension))
    E*=1000
    if mode=='load':delta=F*L/(A*E)
    elif mode=='extension':F=delta*E*A/L
    else:E=F*L/(A*delta)
    return {'Axial stress':float(F/A),'Axial strain':float(delta/L),'Microstrain':float(delta/L*10**6),'Length change':float(delta),'Axial force':float(F),"Young's modulus":float(E/1000)}
s='stress-strain-youngs-modulus-calculator'
for name,kw in [('default',{}),('compression',{'force':-2000}),('zero load',{'force':0}),('extension mode',{'mode':'extension'}),('reverse compression',{'mode':'extension','extension':-.1}),('measured modulus',{'mode':'modulus','force':2000,'extension':.1}),('measured compression',{'mode':'modulus','force':-1000,'extension':-.05}),('alternate geometry',{'area':500,'length':200,'modulus':70,'force':10000})]:add(s,name,kw,axial(**kw))
bad(s,zero_area={'area':0},zero_length={'length':0},zero_modulus={'modulus':0},undefined_modulus={'mode':'modulus','extension':0},opposite_sign={'mode':'modulus','extension':-.05},zero_force_modulus={'mode':'modulus','force':0},empty={'force':''})

# Independently integrate actual and virtual moment diagrams (unit-load method).
# This avoids using the polynomial deflection expressions implemented in TypeScript.
def beam(case='simple-point',length=2,modulus=200,inertia=1e6,c=50,point=1000,udl=1000):
    L=length; EI=modulus*1e9*inertia*1e-12
    simple=case.startswith('simple'); ispoint=case.endswith('point'); load=point if ispoint else udl*L
    def actual(x):
        if simple:
            return load/2*x-(point*max(x-L/2,0) if ispoint else udl*x*x/2)
        return point*(L-x) if ispoint else udl*(L-x)**2/2
    def virtual(x,t):
        if simple:return (L-t)/L*x-max(x-t,0)
        return max(t-x,0)
    def displacement(t):
        cuts=sorted(set(v for v in [0,L,L/2 if ispoint and simple else 0,t] if 0<=v<=L))
        return 1000*sum(quad(lambda x:actual(x)*virtual(x,t)/EI,a,b,epsabs=1e-12,epsrel=1e-12)[0] for a,b in zip(cuts,cuts[1:]))
    m=actual(L/2 if simple else 0)
    return {'Maximum deflection':displacement(L/2 if simple else L),'Maximum bending stress magnitude':m*(c/1000)/(inertia*1e-12)/1e6,'Maximum moment magnitude':m,'Left upward reaction':load/2 if simple else load,'Right upward reaction':load/2 if simple else 0,'Fixed-end reaction moment magnitude':0 if simple else m},[[L*j/8,displacement(L*j/8)] for j in range(9)]
s='beam-deflection-bending-stress-calculator'
for case in ['simple-point','simple-udl','cantilever-point','cantilever-udl']:
    for name,more in [('default geometry',{}),('alternate geometry',{'length':3.3,'modulus':70,'inertia':2e6,'c':25,'point':1850,'udl':875}),('zero load',{'point':0,'udl':0})]:
        kw={'case':case,**more};metrics,points=beam(**kw);add(s,case+' '+name,kw,metrics,plotPoints=points)
bad(s,invalid_case={'case':'unknown'},zero_span={'length':0},zero_E={'modulus':0},negative_I={'inertia':-1},negative_load={'point':-1},negative_udl={'case':'simple-udl','udl':-1},empty={'c':''})

# Decimal subtraction of full and removed shapes, intentionally different from
# the factorized production equations. Pi evaluated from an independent literal.
PI=D('3.1415926535897932384626433832795028841971693993751')
def section(shape='rectangle',width=20,height=40,innerWidth=16,innerHeight=36,diameter=40,innerDiameter=30,dy=0,dx=0):
    b,h,bi,hi,od,id_,Y,X=map(dec,(width,height,innerWidth,innerHeight,diameter,innerDiameter,dy,dx))
    if shape in ['circle','annulus']:
        if shape=='circle':id_=D(0)
        A=PI*(od**2-id_**2)/4;Ix=Iy=PI*(od**4-id_**4)/64;cx=cy=od/2
    else:
        if shape=='rectangle':bi=hi=D(0)
        A=b*h-bi*hi;Ix=(b*h**3-bi*hi**3)/12;Iy=(h*b**3-hi*bi**3)/12;cx=b/2;cy=h/2
    return {k:float(v) for k,v in {'Centroidal Ix':Ix,'Centroidal Iy':Iy,'Section area':A,'Centroidal Sx':Ix/cy,'Centroidal Sy':Iy/cx,'Shifted Ix':Ix+A*Y**2,'Shifted Iy':Iy+A*X**2,'Centroidal polar area moment':Ix+Iy}.items()}
s='area-moment-of-inertia-calculator'
for name,kw in [('default',{}),('swapped rectangle',{'width':40,'height':20}),('circle',{'shape':'circle'}),('annulus',{'shape':'annulus'}),('rectangular tube',{'shape':'tube'}),('shift',{'dx':-20,'dy':30}),('thin annulus',{'shape':'annulus','innerDiameter':39.9999}),('thin rectangular tube',{'shape':'tube','innerWidth':19.9999,'innerHeight':39.9999}),('round shifted',{'shape':'circle','dx':2,'dy':3})]:add(s,name,kw,section(**kw))
bad(s,zero_width={'width':0},equal_diameters={'shape':'annulus','innerDiameter':40},oversize_void={'shape':'tube','innerWidth':21},equal_heights={'shape':'tube','innerHeight':40},negative_inner={'shape':'annulus','innerDiameter':-1},empty={'height':''})

def shaft(shape='solid',outer=40,inner=30,torque=100,length=1,modulus=80):
    R=dec(outer)/2000;r=dec(inner)/2000 if shape=='hollow' else D(0);J=PI/2*(R**4-r**4);T=dec(torque);phi=T*dec(length)/(dec(modulus)*10**9*J);stress=T*R/J/10**6
    return {k:float(v) for k,v in {'Outer shear stress magnitude':abs(stress),'Signed angle of twist':phi,'Signed twist in degrees':phi*180/PI,'Polar area moment J':J*10**12,'Signed outer shear stress':stress}.items()}
s='shaft-torsion-calculator'
for name,kw in [('default',{}),('hollow',{'shape':'hollow'}),('negative torque',{'torque':-100}),('zero torque',{'torque':0}),('long shaft',{'length':5}),('lower modulus',{'modulus':40}),('larger diameter',{'outer':80}),('thin wall',{'shape':'hollow','inner':39.9999})]:add(s,name,kw,shaft(**kw))
bad(s,zero_diameter={'outer':0},zero_length={'length':0},zero_G={'modulus':0},equal_diameters={'shape':'hollow','inner':40},oversize_inner={'shape':'hollow','inner':41},empty={'torque':''})

s='static-kinetic-friction-calculator'
for name,overrides,expect in [
 ('default',{}, {'Static friction limit':40,'Kinetic friction magnitude':30,'Rest equilibrium':'Possible','Signed static friction':-25,'Net horizontal force':0}),
 ('negative applied',{'applied':-25},{'Rest equilibrium':'Possible','Signed static friction':25,'Net horizontal force':0}),
 ('zero applied',{'applied':0},{'Rest equilibrium':'Possible','Signed static friction':0,'Net horizontal force':0}),
 ('at limit',{'applied':40},{'Rest equilibrium':'At static limit','Signed static friction':-40}),
 ('decimal roundoff at limit',{'static':.29,'kinetic':.2,'applied':29},{'Rest equilibrium':'At static limit','Signed static friction':-29}),
 ('beyond limit',{'applied':41},{'Rest equilibrium':'Not possible','Signed static friction':'No static equilibrium'}),
 ('sliding positive',{'mode':'slide-positive'},{'Signed kinetic friction':-30,'Net horizontal force':-5}),
 ('sliding positive with negative applied',{'mode':'slide-positive','applied':-5},{'Signed kinetic friction':-30,'Net horizontal force':-35}),
 ('sliding negative',{'mode':'slide-negative'},{'Signed kinetic friction':30,'Net horizontal force':55}),
 ('no normal load',{'normal':0},{'Static friction limit':0,'Kinetic friction magnitude':0,'Rest equilibrium':'Not possible'}),
 ('zero coefficients',{'static':0,'kinetic':0,'mode':'slide-negative'},{'Signed kinetic friction':0,'Net horizontal force':25})]:add(s,name,overrides,expect)
bad(s,negative_normal={'normal':-1},negative_static={'static':-1},negative_kinetic={'kinetic':-1},kinetic_above_static={'kinetic':.5},empty={'applied':''})

def bolt(mode='torque',diameter=10,k=.2,low=.15,high=.25,force=10000,torque=20):
    d=dec(diameter)/1000;k,lo,hi,F,T=map(dec,(k,low,high,force,torque))
    if mode=='torque':T=k*F*d
    else:F=T/(k*d)
    return {key:float(v) for key,v in {'Modeled nominal torque':T,'Modeled nominal preload':F,'Torque at lower K (fixed preload)':lo*F*d,'Torque at upper K (fixed preload)':hi*F*d,'Preload at lower K (fixed torque)':T/(lo*d),'Preload at upper K (fixed torque)':T/(hi*d)}.items()}
s='bolt-preload-torque-estimator'
for name,kw in [('default',{}),('reverse',{'mode':'preload'}),('changed torque',{'mode':'preload','torque':40}),('zero load',{'force':0}),('zero torque',{'mode':'preload','torque':0}),('fixed K',{'low':.2,'high':.2}),('larger diameter',{'diameter':20}),('different factor',{'k':.3,'low':.2,'high':.4})]:add(s,name,kw,bolt(**kw))
bad(s,zero_k={'k':0},zero_d={'diameter':0},zero_lower={'low':0},lower_above_nominal={'low':.21},upper_below_nominal={'high':.19},negative_torque={'mode':'preload','torque':-1},empty={'force':''})

s='bearing-l10-life-calculator'
def bearing(type='ball',unit='kN',rating=20,load=10,rpm=1000):
    ratio=dec(rating)/dec(load); exponent=D(3) if type=='ball' else D(10)/D(3);million=ratio**exponent
    return {'Basic rating life L10':float(million),'Basic rating life L10h':float(million*10**6/(dec(rpm)*60)),'Dynamic load ratio C/P':float(ratio),'Life exponent':float(exponent)}
for name,kw in [('default',{}),('roller',{'type':'roller'}),('load equals rating',{'load':20}),('above rating',{'load':40}),('twice speed',{'rpm':2000}),('same units scaled',{'unit':'N','rating':20000,'load':10000}),('lbf ratio',{'unit':'lbf','rating':4000,'load':2000}),('light load',{'load':1}),('fractional speed',{'rpm':.1})]:add(s,name,kw,bearing(**kw))
bad(s,zero_load={'load':0},zero_rating={'rating':0},zero_speed={'rpm':0},negative_speed={'rpm':-1},unknown_type={'type':'plain'},invalid_unit={'unit':'psi'},empty={'rating':''})

s='euler-column-buckling-calculator'
def column(length=2,factor=1,modulus=200,inertia=1e6,area=2000,yield_=250):
    L,K,E,I,A,Y=map(dec,(length,factor,modulus,inertia,area,yield_));r=(I/A).sqrt();Le=L*K;slender=Le*1000/r
    # Critical stress formulation, then force from entered area.
    stress=PI**2*E*1000/slender**2
    return {key:float(v) for key,v in {'Ideal Euler critical load':stress*A,'Elastic critical stress':stress,'Effective length':Le,'Radius of gyration':r,'Slenderness ratio':slender,'Critical stress / yield stress':stress/Y}.items()}
for name,kw in [('default',{}),('fixed-free',{'factor':2}),('fixed-fixed',{'factor':.5}),('longer',{'length':4}),('lower modulus',{'modulus':70}),('weak axis',{'inertia':1e5}),('area variation',{'area':4000}),('arbitrary K',{'factor':.7})]:add(s,name,kw,column(**kw))
bad(s,zero_length={'length':0},zero_K={'factor':0},zero_E={'modulus':0},zero_I={'inertia':0},zero_area={'area':0},zero_yield={'yield':0},empty={'inertia':''})

s='mechanical-power-torque-rpm-calculator'
def power(mode='power',torque=10,rpm=3000,power=3141.592653589793):
    T,n,P=map(dec,(torque,rpm,power));omega=n*PI/30
    if mode=='power':P=T*omega
    elif mode=='torque':T=P/omega
    else:omega=P/T;n=omega*30/PI
    # Mechanical hp is 550 ft·lbf per second; use exact definitions of international foot, pound, standard gravity.
    hp=D(550)*D('0.3048')*D('0.45359237')*D('9.80665')
    return {key:float(v) for key,v in {'Mechanical power':P,'Mechanical power (kW)':P/1000,'Mechanical horsepower':P/hp,'Torque':T,'Rotational speed':n,'Angular velocity':omega}.items()}
for name,kw in [('default',{}),('negative torque',{'torque':-10}),('negative speed',{'rpm':-3000}),('both negative',{'torque':-10,'rpm':-3000}),('zero speed',{'rpm':0}),('zero torque',{'torque':0}),('solve torque',{'mode':'torque'}),('solve speed',{'mode':'speed'}),('solve negative torque',{'mode':'torque','power':-3141.592653589793}),('solve zero speed',{'mode':'speed','power':0})]:add(s,name,kw,power(**kw))
bad(s,zero_inverse_speed={'mode':'torque','rpm':0},zero_inverse_torque={'mode':'speed','torque':0},unknown_mode={'mode':'unknown'},empty={'torque':''})

# Integrate the uniform mass density over simple axes. Sphere uses spherical coordinates.
def mass(shape='disk',mass=10,radius=.2,length=1,offset=0,speedUnit='rad',speed=10):
    if shape=='disk':I0=quad(lambda r: r*r*(2*mass*r/radius**2),0,radius,epsabs=1e-13)[0]
    elif shape=='ring':I0=mass*radius**2
    elif shape=='sphere':I0=quad(lambda r: r**4*3*mass/radius**3,0,radius,epsabs=1e-13)[0]*quad(lambda theta: .5*sin(theta)**3,0,pi,epsabs=1e-13)[0]
    else:I0=quad(lambda x:x*x*mass/length,-length/2,length/2,epsabs=1e-13)[0]
    inertia=I0+mass*offset**2;omega=speed*pi/30 if speedUnit=='rpm' else speed
    return {'Centroidal mass moment of inertia':I0,'Mass moment about selected axis':inertia,'Rotational kinetic energy':inertia*omega*omega/2,'Angular speed':omega,'Angular speed (rpm)':omega*30/pi}
s='mass-moment-of-inertia-calculator'
for name,kw in [('default',{}),('ring',{'shape':'ring'}),('sphere',{'shape':'sphere'}),('rod',{'shape':'rod'}),('rod about end',{'shape':'rod','offset':.5}),('offset disk',{'offset':.3}),('rpm',{'speedUnit':'rpm','speed':3000}),('zero speed',{'speed':0}),('double speed',{'speed':20})]:add(s,name,kw,mass(**kw))
bad(s,zero_mass={'mass':0},zero_radius={'radius':0},zero_rod_length={'shape':'rod','length':0},negative_offset={'offset':-1},negative_speed={'speed':-1},empty={'mass':''})

if __name__=='__main__':
    assert len({(c['slug'],c['name']) for c in cases})==len(cases)
    Path(__file__).with_name('c-oracles.json').write_text(json.dumps({'generator':'generate-c-oracles.py: independent Decimal, analytic force balances and SciPy virtual-work/mass integrals','cases':cases},ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')
    print(f'{len(cases)} independent cases')
