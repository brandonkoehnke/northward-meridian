"""Independent decimal/analytic fixture generator; never imports production models.
Run from any directory: python tests/fixtures/foundations2/generate-e-oracles.py.
Uses only the Python standard library. Values are synthetic and do not certify designs.
"""
from decimal import Decimal as D, localcontext
from pathlib import Path
import json

cases = []
PI = D('3.141592653589793238462643383279502884197169399375105820974944')
G = D('9.80665')
HPCONV = D(550)*D('0.3048')*D('4.4482216152605')
slugs = ['sensible-latent-heat-calculator', 'thermal-resistance-conduction-calculator',
         'reynolds-number-flow-regime-calculator', 'bernoulli-pressure-velocity-head-calculator',
         'pipe-pressure-loss-calculator', 'pump-hydraulic-power-calculator']

def dec(value):
    return D(str(value))

def output(values):
    return {key: float(val) if isinstance(val, D) else val for key,val in values.items()}

def add(j, name, overrides, expected):
    cases.append(dict(slug=slugs[j], name=name, overrides={k:str(v) for k,v in overrides.items()},
                      expected=None if expected is None else output(expected)))

def invalid(j, name, **overrides):
    add(j, name, overrides, None)

def heat(name, mass='2', c='4180', dt='10', latent=None, direction='add', power='1000', time=True):
    # Energy is integrated at constant heat capacity over a signed temperature interval,
    # or the total enthalpy jump at a specified phase change.
    m = dec(mass)
    if latent is None:
        energy = m*dec(c)*dec(dt)
        inputs = dict(mass=mass,c=c,dt=dt,mode='sensible')
    else:
        energy = m*dec(latent)*D(1000)*(1 if direction=='add' else -1)
        inputs = dict(mass=mass,latent=latent,direction=direction,mode='latent')
    inputs['duration']='yes' if time else 'no'
    if time: inputs['power']=power
    values={'Signed heat transfer':energy,'Signed heat transfer (kJ)':energy/D(1000),
            'Energy magnitude':abs(energy)/D(3600000),
            'Energy direction':'Into material' if energy>0 else 'Out of material' if energy<0 else 'No net heat transfer'}
    if time:
        seconds=abs(energy)/dec(power)
        values.update({'Ideal duration':seconds,'Ideal duration (minutes)':seconds/D(60)})
    add(0,name,inputs,values)

def conduction(name, thickness, conductivity, area, t1, t2):
    # For the same heat flux through all layers, sum individual temperature drops.
    # The unit-area flux follows from this independent series balance.
    r=sum((dec(l)/dec(k) for l,k in zip(thickness,conductivity)),D(0))
    a=dec(area);q=(dec(t1)-dec(t2))/r
    add(1,name,dict(thickness=','.join(map(str,thickness)),conductivity=','.join(map(str,conductivity)),area=area,t1=t1,t2=t2),
        {'Total thermal resistance':r/a,'Area-normalized resistance':r,'Conduction-only U-value':1/r,
         'Signed heat transfer rate':q*a,'Signed heat flux':q,
         'Heat flow direction':'Side 1 to side 2' if q>0 else 'Side 2 to side 1' if q<0 else 'No net conduction'})

def regime(re):
    return 'At rest' if re==0 else 'Laminar range' if re<2300 else 'Transitional range' if re<4000 else 'Turbulent range'

def reynolds(name, diameter, density, mu, velocity=None, flow=None, nu=None):
    # Evaluate momentum-to-viscosity ratio via volumetric throughput; also check the
    # alternate supplied kinematic property convention. SI area is derived from radius.
    d=dec(diameter);area=PI*(d/2)**2
    throughput=dec(flow)/60000 if flow is not None else dec(velocity)*area
    v=throughput/area if flow is not None else dec(velocity)
    kin=dec(nu) if nu is not None else dec(mu)/dec(density)
    re=v*d/kin
    inputs=dict(diameter=diameter,mode='flow' if flow is not None else 'velocity',viscosity='kinematic' if nu is not None else 'dynamic')
    inputs.update(dict(flow=flow) if flow is not None else dict(velocity=velocity))
    inputs.update(dict(nu=nu) if nu is not None else dict(density=density,mu=mu))
    add(2,name,inputs,{'Reynolds number':re,'Indicative flow regime':regime(re),
        'Mean flow velocity':v,'Volumetric flow rate':throughput*60000,'Internal flow area':area,'Kinematic viscosity':kin})

def bernoulli(name, rho, p1, v1, z1, mode, p2=None, v2=None, z2=None, d1=None, d2=None, basis='gauge'):
    # Express all three energy terms per unit mass, then solve the target term.
    density=dec(rho);p_start=dec(p1)*1000;v_start=dec(v1);z_start=dec(z1)
    total=p_start/density+v_start*v_start/2+G*z_start
    inputs=dict(density=rho,p1=p1,v1=v1,z1=z1,mode=mode,basis=basis)
    if mode in ('velocity','elevation'):inputs['p2']=p2;pressure=dec(p2)*1000
    if mode in ('pressure','elevation'):inputs['v2']=v2;speed=dec(v2)
    if mode!='elevation':inputs['z2']=z2;height=dec(z2)
    if mode=='continuity':
        inputs.update(dict(d1=d1,d2=d2));area1=PI*(dec(d1)/2)**2;area2=PI*(dec(d2)/2)**2
        speed=v_start*area1/area2
    if mode in ('pressure','continuity'):
        pressure=density*(total-speed*speed/2-G*height)
    elif mode=='velocity':
        squared=2*(total-pressure/density-G*height)
        if squared<0: add(3,name,inputs,None);return
        speed=squared.sqrt()
    else:height=(total-pressure/density-speed*speed/2)/G
    if basis=='absolute' and (pressure<0 or p_start<0):add(3,name,inputs,None);return
    values={'Point 2 pressure':pressure/1000,'Point 2 speed':speed,'Point 2 elevation':height,
            'Pressure change (point 2 minus 1)':(pressure-p_start)/1000,'Point 1 total head':total/G,
            'Point 2 total head':(pressure/density+speed*speed/2+G*height)/G}
    if mode=='continuity':values['Conserved volumetric flow']=v_start*area1*60000
    add(3,name,inputs,values)

def loss(name, length, diameter, density, mu, k, factor='entered', f='0.02', velocity=None, flow=None):
    # Independent formulation: laminar pressure gradient from Hagen–Poiseuille
    # volumetric flow relation, or the entered Darcy factor expressed as wall shear.
    l=dec(length);radius=dec(diameter)/2;rho=dec(density);visc=dec(mu);area=PI*radius**2
    q=dec(flow)/60000 if flow is not None else dec(velocity)*area
    v=q/area if flow is not None else dec(velocity);re=rho*v*(2*radius)/visc
    inputs=dict(length=length,diameter=diameter,density=density,mu=mu,k=k,factor=factor,mode='flow' if flow is not None else 'velocity')
    inputs.update(dict(flow=flow) if flow is not None else dict(velocity=velocity))
    if factor=='entered':
        inputs['f']=f;ff=dec(f);tau=ff*rho*v*v/8;major=2*tau*l/radius
    else:
        if re>=2300:add(4,name,inputs,None);return
        ff='Undefined at rest' if re==0 else D(64)/re
        major=8*visc*l*q/(PI*radius**4)
    minor=dec(k)*rho*v*v/2;total=major+minor
    add(4,name,inputs,{'Total pressure-equivalent loss':total,'Total pressure-equivalent loss (kPa)':total/1000,
        'Major friction loss':major,'Minor fitting loss':minor,'Total head loss':total/(rho*G),'Reynolds number':re,
        'Indicative flow regime':regime(re),'Darcy friction factor':ff,'Mean flow velocity':v,'Volumetric flow rate':q*60000,
        'Hydraulic power dissipated':q*total})

def pump(name, flow, density, efficiency, head=None, pressure=None, motor=None):
    # Work per unit mass (gH) times mass throughput; use the energy balance for
    # shaft and motor losses, rather than any pump catalog approximation.
    q=dec(flow);rho=dec(density);eta=dec(efficiency)/100
    energy_per_kg=dec(pressure)*1000/rho if pressure is not None else G*dec(head)
    h=energy_per_kg/G;hyd=rho*q*energy_per_kg;shaft=hyd/eta
    inputs=dict(flow=flow,density=density,pump=efficiency,basis='pressure' if pressure is not None else 'head',motorMode='yes' if motor is not None else 'no')
    inputs.update(dict(pressure=pressure) if pressure is not None else dict(head=head))
    values={'Hydraulic power':hyd,'Pump shaft input power':shaft,'Pump shaft input power (hp)':shaft/HPCONV,'Total pump head':h,
            'Total pressure-equivalent rise':energy_per_kg*rho/1000,'Volumetric flow rate':q*60000,'Modeled pump losses':shaft-hyd}
    if motor is not None:
        inputs['motor']=motor;e=dec(motor)/100;elec=shaft/e
        values.update({'Estimated motor electrical input':elec,'Modeled motor losses':elec-shaft,'Combined pump and motor efficiency':eta*e*100})
    add(5,name,inputs,values)

with localcontext() as ctx:
    ctx.prec=60
    for mass in ('0.125','2','1500'):
        for dt in ('-30','0','10','100'):
            heat(f'sensible m={mass}, dt={dt}',mass=mass,dt=dt)
    heat('energy only, different material',mass='4',c='897',dt='-12.5',time=False)
    for l in ('333','2256'):
        for direction in ('add','remove'):
            heat(f'latent {l}, {direction}',latent=l,direction=direction,power='250')
    for name,ov in [('zero mass',{'mass':'0'}),('negative c',{'c':'-1'}),('zero power',{'power':'0'}),('negative latent',{'mode':'latent','latent':'-1'}),('unknown direction',{'mode':'latent','direction':'unknown'}),('empty',{'dt':''})]:invalid(0,name,**ov)
    for a in ('0.25','2','5'):
        for t1,t2 in ((30,10),(10,30),(20,20)):
            conduction(f'single layer area={a}, {t1} to {t2}',['0.1'],['0.05'],a,t1,t2)
    for layers in (['0.1','0.025'],['0.015','0.035','0.12'],['0.000001']*20):
        k=['0.05','0.2'] if len(layers)==2 else ['0.12','0.03','1.2'] if len(layers)==3 else ['0.1']*20
        conduction(f'{len(layers)} layers',layers,k,'3','45','-5')
        conduction(f'{len(layers)} layers reversed',list(reversed(layers)),list(reversed(k)),'3','-5','45')
    for name,ov in [('zero area',{'area':'0'}),('mismatch',{'thickness':'0.1,0.2'}),('zero thickness',{'thickness':'0'}),('negative conductivity',{'conductivity':'-1'}),('too many layers',{'thickness':','.join(['1']*21),'conductivity':','.join(['1']*21)}),('invalid list',{'conductivity':'1,,2'}),('below absolute zero',{'t1':'-274'}),('empty',{'thickness':''})]:invalid(1,name,**ov)
    for v in ('0','0.001','0.2','2'):
        for d in ('0.05','0.5'):
            reynolds(f'dynamic v={v}, D={d}',d,'1000','0.001',velocity=v)
            reynolds(f'kinematic v={v}, D={d}',d,None,None,velocity=v,nu='0.000001')
    for v in (2299,2300,3999,4000):reynolds(f'exact threshold {v}','1','1','1',velocity=v)
    for q in ('0','0.01','60','235.6194490192345'):reynolds(f'flow {q}','0.05','1000','0.001',flow=q)
    for name,ov in [('zero diameter',{'diameter':'0'}),('negative speed',{'velocity':'-1'}),('zero viscosity',{'mu':'0'}),('negative flow',{'mode':'flow','flow':'-1'}),('zero kinematic viscosity',{'viscosity':'kinematic','nu':'0'}),('zero density',{'density':'0'}),('empty',{'velocity':''})]:invalid(2,name,**ov)
    for v2 in ('0','1','3','5'):
        for z2 in ('-2','0','4'):
            bernoulli(f'pressure v={v2}, z={z2}','1000','100','1','0','pressure',v2=v2,z2=z2)
    for p2 in ('100.5','100','96','80','101'):
        bernoulli(f'velocity p2={p2}','1000','100','1','0','velocity',p2=p2,z2='0')
    for p2 in ('80','100','105'):
        bernoulli(f'elevation p2={p2}','850','100','2','10','elevation',p2=p2,v2='3')
    for d2 in ('0.03','0.06','0.12'):
        bernoulli(f'continuity D2={d2}','1000','100','1','0','continuity',z2='0',d1='0.06',d2=d2)
    bernoulli('gauge negative permitted','1000','1','1','0','pressure',v2='3',z2='0')
    bernoulli('absolute negative rejected','1000','1','1','0','pressure',v2='3',z2='0',basis='absolute')
    bernoulli('absolute input negative rejected','1000','-1','1','0','pressure',v2='0',z2='0',basis='absolute')
    for name,ov in [('zero density',{'density':'0'}),('negative speed',{'v1':'-1'}),('bad reference',{'basis':'other'}),('zero diameter',{'mode':'continuity','d2':'0'}),('negative known absolute',{'basis':'absolute','mode':'velocity','p2':'-1'}),('empty',{'p1':''})]:invalid(3,name,**ov)
    for v in ('0','0.02','0.2','2'):
        for k in ('0','1','4.5'):
            loss(f'entered v={v}, K={k}','10','0.05','1000','0.001',k,velocity=v)
    for v in ('0','0.001','0.02','0.04','2'):
        loss(f'laminar v={v}','10','0.05','1000','0.001','1',factor='laminar',velocity=v)
    for q in ('0','1','10','60'):
        loss(f'flow {q}','30','0.1','900','0.02','2',flow=q)
    loss('zero straight length, fittings only','0','0.05','1000','0.001','1',velocity='2')
    loss('exact laminar cutoff rejected','1','1','1','1','0',factor='laminar',velocity='2300')
    for name,ov in [('zero diameter',{'diameter':'0'}),('negative length',{'length':'-1'}),('negative K',{'k':'-1'}),('zero entered Darcy',{'f':'0'}),('zero viscosity',{'mu':'0'}),('zero density',{'density':'0'}),('negative speed',{'velocity':'-1'}),('empty',{'length':''})]:invalid(4,name,**ov)
    for q in ('0.001','0.01','0.1'):
        for eff in ('25','80','100'):
            pump(f'pressure Q={q}, efficiency={eff}',q,'1000',eff,pressure='100',motor='90')
            pump(f'head Q={q}, efficiency={eff}',q,'850',eff,head='15.5',motor=None)
    pump('ideal combined efficiency','0.01','1000','100',head='10',motor='100')
    for name,ov in [('zero flow',{'flow':'0'}),('zero head',{'basis':'head','head':'0'}),('zero pressure',{'pressure':'0'}),('negative pressure',{'pressure':'-1'}),('zero pump efficiency',{'pump':'0'}),('efficiency over 100',{'pump':'101'}),('motor efficiency over 100',{'motor':'101'}),('motor efficiency zero',{'motor':'0'}),('empty',{'flow':''})]:invalid(5,name,**ov)

Path(__file__).with_name('e-oracles.json').write_text(json.dumps({'method':'Python Decimal, independent energy, momentum, Poiseuille and wall-shear balances','cases':cases},indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(f'Generated {len(cases)} independent cases')
