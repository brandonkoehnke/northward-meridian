"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate,defaults,feeExamples,type Inputs,type Plan } from "./model";

type Lang='en'|'es';
type Field={key:keyof Inputs;en:string;es:string;hint?:[string,string];options?:[string,string,string][];text?:boolean};
const yes:[string,string,string][]=[['yes','Confirmed','Confirmado'],['unknown','Not confirmed','Sin confirmar'],['no','Not eligible / not applicable','No elegible / no corresponde']];
const binary:[string,string,string][]=[['yes','Yes','Sí'],['no','No','No']];
const govOptions:[string,string,string][]=[['none','None','Ninguno'],['pre','TSA PreCheck','TSA PreCheck'],['global','Global Entry','Global Entry'],['nexus','NEXUS','NEXUS']];
const groups:{en:string;es:string;fields:Field[]}[]=[
 {en:'1. Household and travel',es:'1. Hogar y viajes',fields:[
   {key:'adults',en:'Adults (18+)',es:'Adultos (18+) ',hint:['All adults travel together in this model.','El modelo supone que todos los adultos viajan juntos.']},
   {key:'children',en:'Children’s ages (comma-separated)',es:'Edades de los menores (separadas por comas)',text:true,hint:['Enter ages 0–17, or leave blank. Each age advances at the next annual anniversary in the model.','Introduzca edades de 0 a 17, o deje en blanco. Cada edad aumenta en cada aniversario anual del modelo.']},
   {key:'departures',en:'Annual joint U.S. security screenings with PreCheck available',es:'Controles anuales conjuntos en EE. UU. con PreCheck disponible'},
   {key:'clearDepartures',en:'Of those screenings, annual CLEAR+ opportunities',es:'De esos controles, oportunidades anuales con CLEAR+'},
   {key:'arrivals',en:'Annual joint U.S. international air arrivals with program access',es:'Llegadas aéreas internacionales anuales a EE. UU. con acceso al programa'},
   {key:'canadaAir',en:'Annual joint Canadian air arrivals with NEXUS access',es:'Llegadas aéreas anuales a Canadá con acceso NEXUS'},
   {key:'land',en:'Annual joint U.S.–Canada land crossings with NEXUS lanes',es:'Cruces terrestres anuales EE. UU.–Canadá con carril NEXUS'},
 ]},
 {en:'2. Eligibility and current memberships',es:'2. Elegibilidad y membresías actuales',fields:[
   {key:'preEligible',en:'Household confirms TSA PreCheck application eligibility',es:'El hogar confirma los requisitos de solicitud TSA PreCheck',options:yes},
   {key:'globalEligible',en:'Household confirms Global Entry application eligibility',es:'El hogar confirma los requisitos de solicitud Global Entry',options:yes},
   {key:'nexusEligible',en:'Household confirms NEXUS application eligibility',es:'El hogar confirma los requisitos de solicitud NEXUS',options:yes},
   {key:'nexusPre',en:'All relevant NEXUS travelers have confirmed PreCheck benefit',es:'Todos los viajeros NEXUS pertinentes confirman el beneficio PreCheck',options:yes},
   {key:'clearEligible',en:'All adult household members confirm CLEAR+ eligibility',es:'Todos los adultos confirman los requisitos CLEAR+',options:yes},
   {key:'guardianWaiver',en:'Confirmed parent/guardian fee waiver for minors in Global Entry/NEXUS',es:'Exención confirmada para menores por padre, madre o tutor en Global Entry/NEXUS',options:yes},
   {key:'teenEnroll',en:'Enroll teens individually in TSA PreCheck when 13+',es:'Inscribir a adolescentes individualmente en TSA PreCheck desde los 13 años',options:binary},
   {key:'teenIndicator',en:'Expected eligible screening share with unenrolled teens (%)',es:'Porcentaje previsto de controles elegibles con adolescentes sin inscripción (%)',hint:['For age 13–17, same reservation and boarding-pass indicator are required. Use an estimate; younger children must accompany an eligible adult.','Para edades 13–17, se requiere la misma reserva y el indicador en la tarjeta de embarque. Use una estimación; los menores de 13 deben acompañar a un adulto elegible.']},
   {key:'existingGov',en:'Current common government membership',es:'Membresía gubernamental actual común',options:govOptions},
   {key:'govMonths',en:'Whole months remaining on current government membership',es:'Meses completos restantes de la membresía gubernamental actual'},
   {key:'existingMinors',en:'Current Global Entry/NEXUS covers all minor travelers individually',es:'Global Entry/NEXUS actual cubre individualmente a todos los menores',options:binary},
   {key:'existingClearMonths',en:'Whole months remaining on existing household CLEAR+ membership',es:'Meses completos restantes de CLEAR+ del hogar'},
 ]},
 {en:'3. Fees and household reimbursements',es:'3. Tarifas y reembolsos del hogar',fields:[
   {key:'preFee',en:'PreCheck new enrollment fee per person ($)',es:'Tarifa de inscripción inicial PreCheck por persona ($)'},
   {key:'preRenew',en:'PreCheck renewal fee per person ($)',es:'Tarifa de renovación PreCheck por persona ($)'},
   {key:'globalFee',en:'Global Entry application fee per paying member ($)',es:'Tarifa de solicitud Global Entry por miembro de pago ($)'},
   {key:'nexusFee',en:'NEXUS application fee per paying member ($)',es:'Tarifa de solicitud NEXUS por miembro de pago ($)'},
   {key:'clearFee',en:'CLEAR+ primary annual fee ($)',es:'Tarifa principal anual CLEAR+ ($)'},
   {key:'clearAdd',en:'CLEAR+ annual additional adult fee ($)',es:'Tarifa anual CLEAR+ por adulto adicional ($)'},
   {key:'govCredit',en:'Total verified government-program credit per household interval ($)',es:'Crédito gubernamental total confirmado por intervalo del hogar ($)',hint:['Enter the shared amount, not an amount per member. A single credit is never multiplied by family size.','Introduzca la cantidad compartida, no por miembro. El crédito no se multiplica por el número de familiares.']},
   {key:'creditFor',en:'Government programs this credit covers',es:'Programas gubernamentales cubiertos por el crédito',options:[['none','None','Ninguno'],['pre','PreCheck only','Solo PreCheck'],['preGlobal','PreCheck and Global Entry','PreCheck y Global Entry'],['global','Global Entry only','Solo Global Entry'],['nexus','NEXUS only','Solo NEXUS'],['all','All three, confirmed','Los tres, confirmado']]},
   {key:'creditMonths',en:'Months until government credit next available (0 = now)',es:'Meses hasta el próximo crédito gubernamental (0 = ahora)'},
   {key:'creditInterval',en:'Government credit refresh interval (months)',es:'Intervalo de renovación del crédito gubernamental (meses)'},
   {key:'clearCredit',en:'Total verified CLEAR+ annual household credit ($)',es:'Crédito anual CLEAR+ total confirmado del hogar ($)'},
   {key:'clearCreditMonths',en:'Months until next CLEAR+ credit (0 = now)',es:'Meses hasta el próximo crédito CLEAR+ (0 = ahora)'},
 ]},
 {en:'4. Enrollment effort and expected time savings',es:'4. Esfuerzo de inscripción y ahorro previsto de tiempo',fields:[
   {key:'preTravel',en:'PreCheck household enrollment trip expense ($)',es:'Gasto del hogar para inscripción PreCheck ($)'},
   {key:'globalTravel',en:'Global Entry household enrollment trip expense ($)',es:'Gasto del hogar para inscripción Global Entry ($)'},
   {key:'nexusTravel',en:'NEXUS household enrollment trip expense ($)',es:'Gasto del hogar para inscripción NEXUS ($)'},
   {key:'preHours',en:'PreCheck enrollment time per household event (hours)',es:'Tiempo de inscripción PreCheck por trámite del hogar (horas)'},
   {key:'globalHours',en:'Global Entry enrollment time per household event (hours)',es:'Tiempo de inscripción Global Entry por trámite del hogar (horas)'},
   {key:'nexusHours',en:'NEXUS enrollment time per household event (hours)',es:'Tiempo de inscripción NEXUS por trámite del hogar (horas)'},
   {key:'preMinutes',en:'Minutes saved per eligible PreCheck screening',es:'Minutos ahorrados por control elegible PreCheck'},
   {key:'globalMinutes',en:'Minutes saved per eligible U.S. international arrival',es:'Minutos ahorrados por llegada internacional elegible a EE. UU.'},
   {key:'canadaMinutes',en:'Minutes saved per eligible Canadian air arrival',es:'Minutos ahorrados por llegada aérea elegible a Canadá'},
   {key:'landMinutes',en:'Minutes saved per eligible NEXUS land crossing',es:'Minutos ahorrados por cruce terrestre elegible NEXUS'},
   {key:'clearOnlyMinutes',en:'Minutes saved by CLEAR+ without PreCheck',es:'Minutos ahorrados por CLEAR+ sin PreCheck'},
   {key:'clearExtraMinutes',en:'Extra minutes saved by CLEAR+ when using PreCheck',es:'Minutos adicionales ahorrados por CLEAR+ con PreCheck',hint:['Enter incremental benefit, not total savings. CLEAR+ does not replace physical screening.','Introduzca el beneficio adicional, no el ahorro total. CLEAR+ no sustituye el control físico.']},
   {key:'timeValue',en:'Optional household time value ($/hour; 0 = omit)',es:'Valor opcional del tiempo del hogar ($/hora; 0 = omitir)'},
 ]},
];
const labels={
 en:{intro:'Compare eight plans over the next 60 months. Each represents a separate scenario, not memberships you must buy together. Confirm eligibility, fees, benefits and credit terms yourself. Example fees reviewed December 8, 2026; actual enrollment and renewal prices may differ.',evaluate:'Compare household plans',reset:'Reset',result:'Five-year household comparison',baseline:'Keep existing until expiry; no new membership',clearOnly:'CLEAR+ only',none:'No new government program',confirmed:'Eligibility assumptions confirmed by you',verify:'Hypothetical — verify eligibility/benefits',unavailable:'Excluded — eligibility not confirmed as available',gross:'New membership fees',credit:'Modeled reimbursements',travel:'Enrollment travel expense',cost:'Net 5-year cash cost',annual:'Annualized cash cost',uses:'Modeled joint screening/border events',hours:'Gross hours saved',enrollmentHours:'Enrollment hours',netHours:'Net time saved',deltaCost:'Extra cash cost vs baseline',deltaHours:'Extra net hours vs baseline',costPerUse:'Cost per modeled event',incrementalCostPerHour:'Extra cost per extra hour saved',netValue:'Incremental value at entered time rate',summary:'Results count household trips, not person-minutes. Fees already paid are sunk. Keep existing memberships until the entered expiry, then start the selected option. Ages advance on annual anniversaries; new applications are modeled as immediately active and assume confirmed eligibility, not actual approval. Delays, price changes, mixed household memberships, separate trips, card annual fees and proration are not modeled. CLEAR+ annual charge uses one primary per four adults and full incremental add-on cost when an adult ages in; verify your quote. Government credits are household pools refreshed at your entered interval; CLEAR+ credit is a separate annual pool. No actual queue or enrollment times are promised.',start:'Enter your household details, expand the remaining sections if needed, then compare. All calculation inputs stay in the browser.',number:'Enter valid nonnegative numeric inputs; counts and month intervals must be whole numbers.',range:'Check the bounds: 1–12 adults; at most 12 minors aged 0–17; remaining government term ≤60 months, CLEAR+ ≤12; credit interval 1–120; CLEAR opportunities cannot exceed screenings; percentages and minutes within indicated bounds.',option:'Check the membership selections and remaining term. A household with no current government program must have zero remaining months.',example:'Example source review date'},
 es:{intro:'Compare ocho planes durante los próximos 60 meses. Cada plan es un escenario independiente, no una combinación que deba comprar junto con las demás. Confirme los requisitos, tarifas, beneficios y créditos. Tarifas de ejemplo revisadas el 8 de diciembre de 2026; los precios reales pueden variar.',evaluate:'Comparar planes del hogar',reset:'Restablecer',result:'Comparación del hogar a cinco años',baseline:'Conservar membresías hasta vencer; sin inscripción nueva',clearOnly:'Solo CLEAR+',none:'Sin programa gubernamental nuevo',confirmed:'Supuestos de elegibilidad confirmados por usted',verify:'Hipotético: verifique requisitos y beneficios',unavailable:'Excluido: no cumple los requisitos indicados',gross:'Nuevas tarifas de membresía',credit:'Reembolsos del modelo',travel:'Gastos de viaje para inscripción',cost:'Costo neto a 5 años',annual:'Costo anualizado',uses:'Controles y cruces conjuntos del modelo',hours:'Horas brutas ahorradas',enrollmentHours:'Horas de inscripción',netHours:'Tiempo neto ahorrado',deltaCost:'Costo adicional frente al plan base',deltaHours:'Horas netas adicionales frente al plan base',costPerUse:'Costo por evento del modelo',incrementalCostPerHour:'Costo adicional por hora adicional ahorrada',netValue:'Valor incremental al precio del tiempo indicado',summary:'Se cuentan viajes del hogar, no minutos por persona. Las tarifas ya pagadas son costos hundidos. Conserve las membresías actuales hasta su vencimiento y luego inicie la opción elegida. Las edades aumentan en aniversarios anuales; se supone la activación inmediata para comparar, no una aprobación real. No se modelan demoras, cambios de precio, membresías mixtas, viajes separados, anualidades de tarjetas ni prorrateos. CLEAR+ usa un titular por cada cuatro adultos y el costo adicional anual completo al cumplir 18; verifique su cotización. Los créditos gubernamentales son importes compartidos que se renuevan según su intervalo; CLEAR+ tiene un crédito anual separado. No se garantizan colas ni plazos de inscripción.',start:'Introduzca los datos del hogar, despliegue las demás secciones si es necesario y compare. Los valores de cálculo permanecen en el navegador.',number:'Introduzca números no negativos válidos; los recuentos e intervalos de meses deben ser enteros.',range:'Revise los límites: de 1 a 12 adultos y hasta 12 menores de 0 a 17 años; plazo gubernamental restante ≤60 meses y CLEAR+ ≤12; intervalo de crédito de 1 a 120 meses; oportunidades CLEAR+ no mayores que los controles; porcentajes y minutos dentro de los límites.',option:'Revise las selecciones de membresía y el plazo restante. Sin programa gubernamental actual, introduzca cero meses.',example:'Fecha de revisión de los ejemplos'},
} as const;
const govNames={none:'',pre:'TSA PreCheck',global:'Global Entry',nexus:'NEXUS'};
export default function TravelerTool({locale,anchor}:{locale:Lang;anchor:string}){
 const [input,setInput]=useState<Inputs>(defaults);const [active,setActive]=useState(false);
 const L=labels[locale],es=locale==='es';const outcome=active?calculate(input):null;
 const change=(key:keyof Inputs,value:string)=>setInput(old=>({...old,[key]:value}));
 const evaluate=()=>{if(!active)trackEvent('guide_tool_started',{tool:anchor});setActive(true);};
 const money=(v:number|null)=>v===null?'—':new Intl.NumberFormat(es?'es-US':'en-US',{style:'currency',currency:'USD'}).format(Math.abs(v)<0.005?0:v);
 const number=(v:number)=>new Intl.NumberFormat(es?'es-US':'en-US',{maximumFractionDigits:2}).format(Math.abs(v)<0.005?0:v);
 function name(p:Plan){if(p.gov==='none')return p.clear?L.clearOnly:L.baseline;return govNames[p.gov]+(p.clear?' + CLEAR+':'');}
 return <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{es?'Comparador de programas de viaje':'Expedited travel household comparator'}</p>
  <h2 className="mt-3 text-2xl font-semibold">{es?'Compare el costo incremental de ocho planes':'Compare the incremental cost of eight plans'}</h2>
  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{L.intro} {L.example}: {feeExamples.verified}.</p>
  {groups.map((group,i)=><details key={group.en} className="mt-5 rounded-2xl border border-[var(--border)] p-4 sm:p-5" open={i===0?true:undefined}>
   <summary className="cursor-pointer font-semibold">{es?group.es:group.en}</summary>
   <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">{group.fields.map(f=>{const label=es?f.es:f.en;const id=anchor+'-'+f.key;return <label key={f.key} className="block min-w-0 text-sm font-semibold" htmlFor={id}>{label}
     {f.options?<><select id={id} aria-label={label.trim()} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(([value,en,spanish])=><option key={value} value={value}>{es?spanish:en}</option>)}</select><span className="mt-1 block text-xs font-normal [overflow-wrap:anywhere]">{f.options.find(o=>o[0]===input[f.key])?.[es?2:1]}</span></>:<input id={id} aria-label={label.trim()} type="text" inputMode={f.text?'text':'decimal'} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
     {f.hint?<span className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint[es?1:0]}</span>:null}</label>;})}</div>
  </details>)}
  <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={evaluate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">{L.evaluate}</button><button type="button" data-nm-action="reset" onClick={()=>{if(active)trackToolAction("tool_reset", anchor);setInput(defaults);setActive(false);}} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">{L.reset}</button></div>
  <div className="mt-6" aria-live="polite" data-nm-result-scope data-nm-result={outcome?.result ? "ready" : undefined}>{!active?<p>{L.start}</p>:!outcome?.result?<p role="alert" className="font-semibold">{outcome?.error==='range'?L.range:outcome?.error==='option'?L.option:L.number}</p>:<>
   <h3 className="text-xl font-semibold">{L.result}</h3>
   <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{es?'El plan base incluye únicamente los beneficios restantes de las membresías ya pagadas. No suma dos veces un mismo control de seguridad.':'The baseline includes only remaining benefits of existing paid memberships. The same security screening is not counted twice.'}</p>
   <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">{outcome.result.plans.map(p=><article key={p.id} data-plan={p.id} className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <h4 className="text-lg font-semibold [overflow-wrap:anywhere]">{name(p)}</h4><p data-screen={p.screen} className="mt-1 text-xs leading-5">{L[p.screen]}</p>
      {p.screen==='unavailable'?null:<dl className="mt-3 space-y-2">{([['gross',money(p.fees)],['credit',money(p.credits)],['travel',money(p.travel)],['cost',money(p.cost)],['annual',money(p.annual)],['uses',number(p.uses)],['hours',number(p.hours)],['enrollmentHours',number(p.enrollmentHours)],['netHours',number(p.netHours)],['deltaCost',money(p.deltaCost)],['deltaHours',number(p.deltaHours)],['costPerUse',money(p.costPerUse)],['incrementalCostPerHour',money(p.incrementalCostPerHour)],['netValue',money(p.netValue)]] as [keyof typeof L,string][]).map(([key,value])=><div key={key} data-metric={key} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-[var(--border)] pt-2"><dt className="min-w-0 text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{L[key]}</dt><dd className="font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</dd></div>)}</dl>}
    </article>)}</div>
  </>}</div>
  <p className="mt-5 text-sm leading-6 text-[var(--muted)]">{L.summary}</p>
 </div>;
}
