"""Independent D fixtures; Python standard library plus SciPy quadrature.
Decimal circuits, complex phasors, and numerical waveform integration.
No production model or UI formatter is imported.
"""
import cmath
import json
import math
from decimal import Decimal as D, localcontext
from pathlib import Path
from fractions import Fraction

cases=[]
def add(slug,name,overrides,expected,**extra):
    cases.append(dict(slug=slug,name=name,overrides={k:str(v) for k,v in overrides.items()},expected=expected,**extra))
def bad(slug,**items):
    for name,ov in items.items():add(slug,name,ov,None)
def dec(v):return D(str(v))
def fl(**items):return {k:float(v) for k,v in items.items()}

s='ohms-law-power-calculator'
# Generate consistent reference pairs from independently chosen V and R; do not solve the inverse in the oracle.
for v,r in [(12,6),(9,3),(0.125,250),(1e-3,1e6)]:
    with localcontext() as ctx:
        ctx.prec=45
        V,R=dec(v),dec(r); I=V/R; P=V*I
        quantities={'v':V,'r':R,'i':I,'p':P}; expected=fl(Voltage=V,Current=I,Resistance=R,**{'Dissipated power':P})
        for pair in ('vr','ir','vi','pr','pv','pi'):
            add(s,f'{pair} V={v} R={r}',dict(pair=pair,**{k:quantities[k] for k in pair}),expected)
for pair in ('vr','ir','pr'):
    add(s,'zero with known resistance '+pair,dict(pair=pair,**{pair[0]:0,'r':6}),fl(Voltage=0,Current=0,Resistance=6,**{'Dissipated power':0}))
bad(s,zero_r={'r':0},negative_r={'r':-1},underdetermined_vi={'pair':'vi','v':0,'i':0},inconsistent_vi={'pair':'vi','v':1,'i':0},degenerate_pv={'pair':'pv','v':0,'p':0},inconsistent_pi={'pair':'pi','i':0,'p':1},negative_v={'v':-1},empty={'v':''})

# Decimal/Fraction network oracles. Compute branch quantities by exact fractions, then aggregate.
for cap,s in [(False,'series-parallel-resistance-calculator'),(True,'series-parallel-capacitance-calculator')]:
    inputs=[([100,200],'ohm',1),([1,2,3],'kohm',1000),([.125,3.5],'mohm',1000000),([3],'ohm',1),([1e-8,1e8],'ohm',1)] if not cap else [([10,20],'uf',1e-6),([1,2,3],'nf',1e-9),([3],'pf',1e-12),([.125,3.5],'mf',1e-3),([1e-5,1e4],'uf',1e-6)]
    for vals,unit,scale in inputs:
        x=[Fraction(str(v))*Fraction(str(scale)) for v in vals]; total=sum(x); inverse=1/sum(1/a for a in x)
        for topo in ('series','parallel'):
            for v in (0,12):
                V=Fraction(v);eq=(inverse if topo=='series' else total) if cap else (total if topo=='series' else inverse)
                if cap:
                    volts=[eq*V/a if topo=='series' else V for a in x]; charge=[a*b for a,b in zip(x,volts)]; energy=sum(q*b/2 for q,b in zip(charge,volts))
                    expected=fl(**{'Equivalent capacitance':eq*10**6,'Series equivalent':inverse*10**6,'Parallel equivalent':total*10**6,'Source charge magnitude':eq*V*10**6,'Stored energy':energy})
                else:
                    volts=[V*a/eq if topo=='series' else V for a in x]; current=[b/a for a,b in zip(x,volts)]
                    expected=fl(**{'Equivalent resistance':eq,'Series equivalent':total,'Parallel equivalent':inverse,'Source current':V/eq,'Total dissipated power':sum(a*b for a,b in zip(current,volts))})
                add(s,f'{topo} {vals} {unit} {v} V',dict(topology=topo,values=', '.join(map(str,vals)),unit=unit,v=v),expected)
    bad(s,zero={'values':'0, 10'},negative={'values':'-1, 10'},bad_list={'values':'1,,2'},too_many={'values':','.join(['1']*51)},empty={'values':''},bad_unit={'unit':'unknown'},negative_voltage={'v':-1})

s='ac-single-three-phase-power-calculator'
# Use complex RMS phasors with phase voltages summed across a balanced system.
for phase in ('single','three'):
    for pf in (0,.6,.8,1):
        for direction in ('lead','lag'):
            v,a=400,10; phase_count=3 if phase=='three' else 1; V=v/math.sqrt(3) if phase_count==3 else v
            angle=math.acos(pf)*(1 if direction=='lag' else -1)
            z=phase_count*V*cmath.rect(a,angle)
            expected=fl(**{'Real power':z.real if pf else 0,'Apparent power':abs(z),'Reactive power':z.imag,'RMS line current':a,'Phase angle (voltage minus current)':math.degrees(angle),'Power factor':pf})
            add(s,f'{phase} {pf} {direction}',dict(phase=phase,pf=pf,direction=direction),expected)
            if pf:add(s,f'inverse {phase} {pf} {direction}',dict(phase=phase,mode='current',kw=z.real/1000,pf=pf,direction=direction),expected)
add(s,'zero current',dict(a=0),fl(**{'Real power':0,'Apparent power':0,'Reactive power':0,'RMS line current':0}))
bad(s,zero_v={'v':0},over_pf={'pf':1.01},negative_pf={'pf':-.1},undefined_current={'mode':'current','pf':0,'kw':0},negative_current={'a':-1},empty={'a':''})

s='power-factor-correction-calculator'
# Reference power triangle via complex power; derive branch C from Iq = |Q|/V and dV/dt peak relation.
for p,pf1,pf2 in [(10,.8,1),(100,.75,.93),(2,.6,.8),(10,1,1),(0,.8,.9),(10,.8,.8)]:
    q1=math.sqrt(max(0,(p/pf1)**2-p*p));q2=math.sqrt(max(0,(p/pf2)**2-p*p));q=q1-q2
    for topo in ('none','single','wye','delta'):
        exp=fl(**{'Ideal compensation magnitude':q,'Initial reactive power':q1,'Target reactive power':q2,'Initial apparent power':p/pf1,'Target apparent power':p/pf2})
        if topo!='none':
            branch=400/math.sqrt(3) if topo=='wye' else 400; branches=1 if topo=='single' else 3; Iq=q*1000/branches/branch
            exp.update(fl(**{'Ideal capacitance per branch':Iq/(2*math.pi*50*branch)*1e6,'RMS voltage per branch':branch}))
        add(s,f'{topo} {p} {pf1} {pf2}',dict(kw=p,initial=pf1,target=pf2,topology=topo),exp)
bad(s,lower_target={'initial':.9,'target':.8},zero_initial={'initial':0},over_target={'target':1.01},negative_power={'kw':-1},zero_freq={'topology':'wye','hz':0},zero_voltage={'topology':'delta','v':0},empty={'initial':''})

s='dc-ac-voltage-drop-calculator'
# First-order voltage projection computed as real part of complex impedance times current phasor.
for circuit in ('dc','single','three'):
    for direction in ('lag','lead'):
        for r,x,pf,L,a,V in [(.02,.005,.8,10,5,24),(.001,.03,.6,10,5,24),(.02,.005,1,0,5,24),(.02,.005,.8,10,0,24),(.2,.005,.8,100,5,24)]:
            factor=math.sqrt(3) if circuit=='three' else 2; angle=math.acos(pf)*(1 if direction=='lag' else -1)
            phasor=complex(a,0) if circuit=='dc' else cmath.rect(a,-angle)
            Z=complex(r,0 if circuit=='dc' else x)*L
            drop=factor*(Z*phasor).real;loss=(3 if circuit=='three' else 2)*r*L*a*a
            exp=fl(**{'Estimated signed voltage drop':drop,'Signed voltage drop percent':drop*100/V,'Conductor resistive loss':loss});exp['Estimated receiving voltage']='Outside model range' if drop>=V else V-drop
            add(s,f'{circuit} {direction} R={r} L={L} I={a}',dict(circuit=circuit,direction=direction,r=r,x=x,pf=pf,length=L,a=a,v=V),exp)
bad(s,zero_supply={'v':0},negative_length={'length':-1},negative_r={'r':-1},bad_pf={'circuit':'single','pf':1.1},negative_x={'circuit':'three','x':-1},empty={'a':''})

s='series-rlc-impedance-resonance-calculator'
for r,l,c,v in [(10,10,1,1),(1,100,.1,0),(2,1,100,12),(1e6,.001,1,5)]:
    # Phasor from derivative and integral impedances; use complex arithmetic, not explicit hypotenuse/angle formula.
    L=l/1000;C=c/1e6;f0=math.sqrt(1/(L*C))/(2*math.pi)
    def z(f):return r+1j*2*math.pi*f*L+1/(1j*2*math.pi*f*C)
    for f in (1000,f0,f0/2,f0*2):
        Z=z(f);I=complex(v,0)/Z
        exp=fl(**{'Impedance magnitude':abs(Z),'Net reactance':Z.imag,'Impedance phase angle':math.degrees(cmath.phase(Z)),'Ideal resonance frequency':f0,'RMS current':abs(I),'Real power':(v*I.conjugate()).real,'Series quality factor':abs((1j*2*math.pi*f0*L)/r)})
        add(s,f'R={r} L={l} C={c} f={f}',dict(r=r,l=l,c=c,hz=f,v=v),exp,plotPoints=[[f0*10**((j-8)/4),abs(z(f0*10**((j-8)/4)))] for j in range(17)])
bad(s,zero_r={'r':0},zero_l={'l':0},zero_c={'c':0},zero_freq={'hz':0},negative_v={'v':-1},empty={'hz':''})

s='transformer-turns-ratio-calculator'
for np,ns,vp,a in [(1000,100,120,2),(100,1000,12,2),(100,100,24,1),(100,10,120,0)]:
    Np,Ns,Vp,Is=map(dec,(np,ns,vp,a));ratio=Np/Ns;Vs=Vp*Ns/Np;VA=Vs*Is;Ip=VA/Vp
    expected=fl(**{'Secondary voltage':Vs,'Primary voltage':Vp,'Secondary current':Is,'Primary current':Ip,'Ideal apparent power':VA,'Primary to secondary turns ratio':ratio});expected['Reflected impedance magnitude']=float(Vp/Ip) if Ip else 'Open load (ideal)'
    for side in ('primary','secondary'):
        ov=dict(np=np,ns=ns,side=side,v=Vp if side=='primary' else Vs,a=a)
        add(s,f'{side} {np}:{ns} current {a}',ov,expected)
        if a:add(s,f'{side} {np}:{ns} resistance',dict(ov,mode='resistance',r=Vs/Is),expected)
bad(s,zero_turns={'ns':0},fractional_turns={'np':1.5},zero_voltage={'v':0},negative_current={'a':-1},zero_load={'mode':'resistance','r':0},empty={'np':''})

s='battery-series-parallel-calculator'
for ns,np,v,ah in [(4,2,3.6,2.5),(1,1,1.5,1.2),(8,1,1.2,2),(1,8,1.2,2),(100,100,3.7,.5)]:
    V,C=dec(v),dec(ah);Wh=ns*np*V*C
    for mode in ('none','power','current'):
        exp=fl(**{'Nominal pack voltage':ns*V,'Nominal pack capacity':np*C,'Nominal pack energy':Wh,'Identical cell count':ns*np})
        if mode=='power':exp['Ideal runtime']=float(Wh/12)
        if mode=='current':exp['Ideal runtime']=float(np*C)
        add(s,f'{ns}S{np}P {mode}',dict(ns=ns,np=np,v=v,ah=ah,mode=mode),exp)
bad(s,zero_count={'ns':0},fractional_count={'np':1.5},zero_ah={'ah':0},negative_v={'v':-1},zero_load={'mode':'power','load':0},zero_current={'mode':'current','a':0},empty={'v':''})

s='rms-peak-peak-to-peak-calculator'
# Numerical quadrature of ideal zero-mean shapes plus offset over full cycles;
# split at the square discontinuity and triangle turning point.
from scipy.integrate import quad
shapes={'sine':lambda t:math.sin(2*math.pi*t),'square':lambda t:1 if t<.5 else -1,'triangle':lambda t:1-4*abs(t-.5)}
for shape,fn in shapes.items():
    for amp,offset in [(10,0),(10,5),(3,-7),(0,0),(0,-2)]:
        ac=math.sqrt(quad(lambda t:(amp*fn(t))**2,0,1,points=[.5],epsabs=1e-12)[0]);total=math.sqrt(quad(lambda t:(amp*fn(t)+offset)**2,0,1,points=[.5],epsabs=1e-12)[0]);peak=max(abs(offset-amp),abs(offset+amp))
        exp=fl(**{'AC amplitude':amp,'Peak-to-peak voltage':2*amp,'AC-only RMS':ac,'Total RMS (AC + DC)':total,'Minimum instantaneous voltage':offset-amp,'Maximum instantaneous voltage':offset+amp,'Absolute peak voltage':peak});exp['Total crest factor']=peak/total if total else 'Undefined (zero waveform)'
        for mode,val in [('peak',amp),('pp',2*amp),('ac',ac),('total',max(total,abs(offset)))]:
            add(s,f'{shape} amplitude {amp} offset {offset} from {mode}',dict(shape=shape,mode=mode,value=val,offset=offset),exp)
bad(s,total_below_offset={'mode':'total','value':4,'offset':-5},negative_value={'value':-1},bad_shape={'shape':'pulse'},bad_mode={'mode':'random'},empty={'value':''})

Path(__file__).with_name('d-oracles.json').write_text(json.dumps(dict(schema=1,cases=cases),indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(len(cases),'cases')
