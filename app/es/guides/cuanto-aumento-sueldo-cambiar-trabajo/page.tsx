import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import GuidedEntry from "@/app/components/article/GuidedEntry";
import { InformationCard, FormulaCard, ExampleCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import QuestionsToAsk from "@/app/components/article/QuestionsToAsk";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import CalculadoraCambioTrabajo from "./CalculadoraCambioTrabajo";

const slug = "cuanto-aumento-sueldo-cambiar-trabajo";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const englishUrl = `${site}/guides/how-much-raise-changing-jobs-worth-it`;
const published = "2026-12-02";
const seoTitle = "¿Cuánto aumento de sueldo necesito para cambiar de trabajo?";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url, languages: { en: englishUrl, es: url } }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", locale: "es_US", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "es", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "calculadora-aumento-sueldo", label: "Calculadora de aumento" }, { id: "respuesta", label: "¿Cuánto aumento conviene?" }, { id: "compensacion", label: "Sueldo y beneficios" }, { id: "gastos", label: "Gastos y tiempo de traslado" }, { id: "modelo", label: "Cómo se calcula" }, { id: "ejemplos", label: "Ejemplos prácticos" }, { id: "negociacion", label: "Antes de negociar" }, { id: "checklist", label: "Antes de decidir" }, { id: "preguntas", label: "Preguntas para la empresa" }, { id: "takeaways", label: "Puntos clave" }, { id: "fuentes", label: "Fuentes" },
] as const;
const scenarios = [
  { id: "oferta", title: "Ya tengo una oferta de trabajo.", summary: "Compare cuánto ganaría o perdería después de considerar los cambios de gastos y beneficios.", guidance: "Introduzca ambos sueldos anuales y los cambios de costos; use una sola moneda y una base salarial comparable.", destinationId: "calculadora-aumento-sueldo", destinationLabel: "Calculadora de cambio de trabajo" },
  { id: "pedir", title: "Quiero saber cuánto sueldo pedir.", summary: "Distinga el mínimo de equilibrio del objetivo que desea negociar.", guidance: "Calcule primero el sueldo que compensa los cambios y luego añada la mejora que espera obtener.", destinationId: "modelo", destinationLabel: "Cómo se calcula" },
  { id: "traslado", title: "El nuevo empleo exige más tiempo de traslado.", summary: "Compare gastos de transporte y horas por separado.", guidance: "Estime los gastos mensuales reales; decida si quiere asignar un valor a las horas adicionales.", destinationId: "gastos", destinationLabel: "Gastos y tiempo de traslado" },
] as const;

export default function CambioTrabajoGuide() {
  return <div lang="es"><GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData} guidedEntry={<GuidedEntry locale="es" scenarios={scenarios} />}>
    <div className="mx-auto max-w-4xl px-6 pt-6"><a lang="en" className="text-sm font-semibold text-[var(--accent)] underline" href="/guides/how-much-raise-changing-jobs-worth-it">Read the English guide</a></div>
    <CalculadoraCambioTrabajo />
    <GuideSection locale="es" id="respuesta" eyebrow="La decisión" title="Un aumento del 10 % no significa necesariamente que el cambio convenga.">
      <p>No existe un porcentaje mínimo que sirva para todos. Un sueldo más alto puede venir acompañado de menos beneficios, más gastos de transporte o un horario menos flexible. También puede ocurrir lo contrario: un empleo con menor sueldo puede reducir gastos o mejorar su calidad de vida.</p>
      <p>Distinga tres cifras: el aumento que suele observarse en el mercado, el sueldo que compensa sus propios costos y el objetivo que desea negociar. La calculadora estima las dos últimas a partir de sus datos; no predice qué oferta recibirá.</p>
    </GuideSection>
    <GuideSection locale="es" id="compensacion" eyebrow="Compensación total" title="Compare los beneficios que cambian de un empleo al otro.">
      <p>El sueldo es solo una parte de la compensación. En Estados Unidos, la Oficina de Estadísticas Laborales (BLS) incluye también seguros, permisos remunerados, remuneración adicional y aportes de jubilación en sus mediciones. Esos promedios empresariales no representan necesariamente el valor de sus beneficios personales.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <InformationCard title="Beneficios y bonos recurrentes"><p>Compare aportes del empleador, bonos razonablemente esperados y otros beneficios. Use la diferencia anual: positiva si gana valor, negativa si lo pierde.</p></InformationCard>
        <InformationCard title="Deducciones y seguros"><p>Compare lo que sale de su bolsillo, no solo el precio anunciado del plan. Si utiliza sueldos netos, evite volver a restar deducciones de nómina ya incluidas.</p></InformationCard>
      </div>
      <p>Algunos beneficios, como el seguro de salud o los días libres, no equivalen a dinero disponible. Si no puede valorarlos con confianza, analícelos por separado en lugar de inventar una cifra.</p>
    </GuideSection>
    <GuideSection locale="es" id="gastos" eyebrow="Costos del cambio" title="Separe los gastos recurrentes, los gastos únicos y su tiempo.">
      <p>Calcule la diferencia mensual de transporte, estacionamiento, comidas fuera de casa y cuidado infantil. Use un número negativo cuando el nuevo empleo reduzca un gasto. Multiplicar la diferencia mensual por doce permite compararla con su sueldo anual.</p>
      <p>Los costos de mudanza, un bono que debe devolver o un período sin sueldo son gastos únicos. No los trate como gastos que se repiten indefinidamente: su importancia depende de cuánto tiempo espera permanecer en el empleo.</p>
      <p>Para las horas de traslado, indique el cambio semanal y las semanas que realmente viajará. Puede asignar un valor por hora si le resulta útil, o dejarlo en cero y comparar el tiempo por separado. Ese valor es una preferencia, no una pérdida de dinero en efectivo.</p>
    </GuideSection>
    <GuideSection locale="es" id="modelo" eyebrow="Método transparente" title="Calcule primero el equilibrio y después el objetivo.">
      <FormulaCard title="Fórmulas de la calculadora" lines={["Gastos recurrentes anuales = 12 × diferencias mensuales de transporte y otros gastos.", "Diferencia económica anual = sueldo ofrecido − sueldo actual + diferencia anual de beneficios − gastos recurrentes anuales.", "Valor anual del tiempo = horas adicionales por semana × semanas por año × valor por hora.", "Sueldo de equilibrio = sueldo actual − diferencia de beneficios + gastos recurrentes + valor del tiempo + gastos únicos ÷ años previstos (mínimo cero).", "Sueldo objetivo = umbral matemático de equilibrio + sueldo actual × porcentaje de mejora deseado (mínimo cero)."]} />
      <p>El plazo elegido reparte los gastos únicos para comparar el equilibrio económico a lo largo de ese período. El resultado del primer año sin valorar el tiempo resta los gastos únicos completos. Si la diferencia económica recurrente es positiva, la recuperación estimada se calcula dividiendo los gastos únicos por esa diferencia mensual; es una recuperación económica, no una garantía de liquidez.</p>
      <p>La herramienta no calcula impuestos, inflación, rentabilidad de inversiones, conversiones de moneda ni reglas laborales de un país. Para una comparación de poder adquisitivo, use sueldos netos comparables y gastos que todavía no estén descontados. Con cifras brutas, el resultado solo es una referencia aproximada para negociar, no una equivalencia exacta de sueldo neto.</p>
    </GuideSection>
    <GuideSection locale="es" id="ejemplos" eyebrow="Ejemplos ilustrativos" title="La misma subida salarial puede tener resultados distintos.">
      <div className="space-y-5">
        <ExampleCard locale="es" label="Ejemplo 1" title="Un sueldo mayor con gastos adicionales" facts={["Sueldo anual actual: 60 000 USD; oferta: 68 000 USD.", "Beneficios: 1 000 USD menos al año; gastos: 200 USD más al mes.", "Gastos únicos: 2 000 USD; horizonte: 2 años; sin asignar precio al tiempo."]} result="La mejora recurrente es de 4 600 USD al año. El sueldo de equilibrio es de 64 400 USD. Si desea una mejora anual adicional del 5 % de su sueldo actual, el objetivo es de 67 400 USD. Son cifras ilustrativas, no una proyección de impuestos." />
        <ExampleCard locale="es" label="Ejemplo 2" title="Un empleo con menos gastos" facts={["Sueldo actual: 40 000 unidades al año; oferta: 39 000.", "Ahorro mensual de transporte: 150 unidades; beneficios iguales.", "Sin gastos únicos ni valoración monetaria del tiempo."]} result="Aunque el sueldo baja 1 000 unidades al año, el ahorro anual de transporte es de 1 800. La mejora económica recurrente estimada es de 800 unidades." />
      </div>
    </GuideSection>
    <GuideSection locale="es" id="negociacion" eyebrow="Negociación" title="Use el cálculo como referencia, no como única razón para aceptar.">
      <p>Investigue el rango salarial del puesto y tenga en cuenta su experiencia, alternativas y posibilidades de crecimiento. El indicador de crecimiento salarial del Banco de la Reserva Federal de Atlanta distingue a quienes cambian de empleo de quienes no lo hacen, pero sus estadísticas de Estados Unidos no fijan un porcentaje adecuado para su situación ni describen otros países.</p>
      <p>Una vez que conozca su punto de equilibrio, elija un objetivo que compense la incertidumbre y el esfuerzo del cambio. Compare también estabilidad, condiciones de trabajo, prestaciones, horario, flexibilidad y expectativas de ascenso. Si la oferta es cercana al mínimo, solicite cifras concretas de nómina y beneficios antes de decidir.</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Compare ambos sueldos en la misma moneda, período y base bruta o neta.", "Confirme beneficios y bonos que realmente espera recibir.", "Estime gastos mensuales, gastos únicos y horas de traslado por separado.", "Calcule el equilibrio y un objetivo de mejora que tenga sentido para usted.", "Revise condiciones laborales, impuestos y deducciones aplicables antes de aceptar."]} />
    <QuestionsToAsk locale="es" id="preguntas" questions={["¿El sueldo ofrecido es bruto o neto y cuál es su frecuencia de pago?", "¿Qué bonos, aportes y beneficios están garantizados y cuáles son variables?", "¿Cuántos días debo trabajar presencialmente y qué horarios se esperan?", "¿Hay costos de mudanza o condiciones de devolución de bonos?", "¿Cuándo se revisa el sueldo y qué posibilidades de desarrollo ofrece el puesto?"]} />
    <KeyTakeaways locale="es" id="takeaways" items={["No hay un porcentaje de aumento universal para cambiar de trabajo.", "Compare diferencias de beneficios y gastos, no solo sueldos.", "Distinga el equilibrio económico de su objetivo de negociación.", "El resultado es una estimación; no sustituye una comparación fiscal, laboral ni personal."]} />
    <Sources locale="es" id="fuentes" sources={[{ title: "Costos de compensación del empleador (en inglés)", publisher: "Oficina de Estadísticas Laborales de Estados Unidos (BLS)", href: "https://www.bls.gov/ecec/" }, { title: "Wage Growth Tracker — crecimiento salarial (en inglés)", publisher: "Banco de la Reserva Federal de Atlanta", href: "https://www.atlantafed.org/research-and-data/data/wage-growth-tracker" }]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout></div>;
}
