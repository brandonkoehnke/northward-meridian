import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "rental-car-prepaid-fuel-comparison",
    "href": "/guides/rental-car-prepaid-fuel-comparison",
    "loc": "en",
    "initial": [
      [
        "Prepaid minus self-refill cost",
        "$8.00"
      ],
      [
        "Self-refill cost",
        "$40.00"
      ],
      [
        "Prepaid cost",
        "$48.00"
      ],
      [
        "Return fuel charge",
        "$100.00"
      ],
      [
        "Unused prepaid fuel",
        "6 gal"
      ],
      [
        "Self-refill crossover fuel use",
        "12.2857 gal"
      ]
    ],
    "changes": [
      {
        "label": "Expected fuel consumed from final full tank",
        "kind": "number",
        "value": "14"
      }
    ],
    "after": [
      [
        "Prepaid minus self-refill cost",
        "-$6.00"
      ],
      [
        "Unused prepaid fuel",
        "2 gal"
      ]
    ],
    "blank": "Usable tank capacity",
    "default": "16"
  },
  {
    "slug": "airport-parking-vs-rideshare-cost",
    "href": "/guides/airport-parking-vs-rideshare-cost",
    "loc": "en",
    "initial": [
      [
        "Rideshare minus parking total",
        "$27.00"
      ],
      [
        "Drive and park total",
        "$138.00"
      ],
      [
        "Round-trip rideshare total",
        "$165.00"
      ],
      [
        "Maximum equivalent daily parking rate",
        "$18.86"
      ],
      [
        "Equal-cost parking days",
        "8.8 days"
      ]
    ],
    "changes": [
      {
        "label": "Charged parking days",
        "kind": "number",
        "value": "10"
      }
    ],
    "after": [
      [
        "Rideshare minus parking total",
        "-$18.00"
      ],
      [
        "Drive and park total",
        "$183.00"
      ]
    ],
    "blank": "Charged parking days",
    "default": "7"
  },
  {
    "slug": "concentrated-product-dilution-cost",
    "href": "/guides/concentrated-product-dilution-cost",
    "loc": "en",
    "initial": [
      [
        "Concentrate cost per usable liter",
        "1.3433 USD/L"
      ],
      [
        "Ready-to-use cost per liter",
        "5.3333 USD/L"
      ],
      [
        "Prepared volume",
        "10 L"
      ],
      [
        "Usable volume after loss",
        "9 L"
      ],
      [
        "Total preparation cost",
        "$12.09"
      ]
    ],
    "changes": [
      {
        "label": "Prepared volume discarded or lost",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Usable volume after loss",
        "10 L"
      ],
      [
        "Concentrate cost per usable liter",
        "1.209 USD/L"
      ]
    ],
    "blank": "Purchased concentrate volume",
    "default": "1000"
  },
  {
    "slug": "bulk-buying-spoilage-break-even",
    "href": "/guides/bulk-buying-spoilage-break-even",
    "loc": "en",
    "initial": [
      [
        "Small minus bulk cost per consumed unit",
        "0.125 USD/unit"
      ],
      [
        "Small package cost per consumed unit",
        "3 USD/unit"
      ],
      [
        "Bulk package cost per consumed unit",
        "2.875 USD/unit"
      ],
      [
        "Bulk usable quantity",
        "8 units"
      ],
      [
        "Maximum bulk waste for equal unit cost",
        "23.3333 %"
      ]
    ],
    "changes": [
      {
        "label": "Bulk package wasted share",
        "kind": "number",
        "value": "40"
      }
    ],
    "after": [
      [
        "Bulk usable quantity",
        "6 units"
      ],
      [
        "Bulk package cost per consumed unit",
        "3.8333 USD/unit"
      ]
    ],
    "blank": "Small package quantity in matching units",
    "default": "2"
  },
  {
    "slug": "printer-subscription-vs-cartridge-cost",
    "href": "/guides/printer-subscription-vs-cartridge-cost",
    "loc": "en",
    "initial": [
      [
        "Cartridge minus subscription cost",
        "$18.00"
      ],
      [
        "Subscription horizon cost",
        "$162.00"
      ],
      [
        "Cartridge horizon consumption cost",
        "$180.00"
      ],
      [
        "Extra billed blocks per month",
        "5 blocks"
      ]
    ],
    "changes": [
      {
        "label": "Pages in a representative month",
        "kind": "number",
        "value": "51"
      }
    ],
    "after": [
      [
        "Extra billed blocks per month",
        "1 blocks"
      ],
      [
        "Subscription horizon cost",
        "$90.00"
      ],
      [
        "Cartridge horizon consumption cost",
        "$91.80"
      ]
    ],
    "blank": "Pages in a representative month",
    "default": "100"
  },
  {
    "slug": "foreign-transaction-atm-fee-comparison",
    "href": "/guides/foreign-transaction-atm-fee-comparison",
    "loc": "en",
    "initial": [
      [
        "A minus B additional fees",
        "$34.00"
      ],
      [
        "A additional fees",
        "$40.00"
      ],
      [
        "B additional fees",
        "$6.00"
      ],
      [
        "A total modeled cost",
        "$1,040.00"
      ],
      [
        "B total modeled cost",
        "$1,006.00"
      ]
    ],
    "changes": [
      {
        "label": "Number of cash withdrawals",
        "kind": "number",
        "value": "4"
      }
    ],
    "after": [
      [
        "A minus B additional fees",
        "$40.00"
      ],
      [
        "A additional fees",
        "$50.00"
      ],
      [
        "B additional fees",
        "$10.00"
      ]
    ],
    "blank": "Purchase value at common reference rate",
    "default": "800"
  },
  {
    "slug": "software-subscription-seat-utilization",
    "href": "/guides/software-subscription-seat-utilization",
    "loc": "en",
    "initial": [
      [
        "Modeled right-sizing net savings",
        "$2,000.00"
      ],
      [
        "Current seat utilization",
        "64 %"
      ],
      [
        "Target paid seats after lock",
        "35 seats"
      ],
      [
        "Potential removable seats",
        "15 seats"
      ],
      [
        "Current horizon cost",
        "$9,000.00"
      ],
      [
        "Revised horizon cost",
        "$7,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Months before seat reduction is permitted",
        "kind": "number",
        "value": "12"
      }
    ],
    "after": [
      [
        "Modeled right-sizing net savings",
        "$0.00"
      ],
      [
        "Revised horizon cost",
        "$9,000.00"
      ]
    ],
    "blank": "Currently paid seats",
    "default": "50"
  },
  {
    "slug": "compare-usps-postage-shipping-cost",
    "href": "/guides/compare-usps-postage-shipping-cost",
    "loc": "en",
    "initial": [
      [
        "Option B minus A total cost",
        "$3.50"
      ],
      [
        "Option A total cost",
        "$11.50"
      ],
      [
        "Option B total cost",
        "$15.00"
      ],
      [
        "Option A quoted-window check",
        "Exceeds entered window"
      ],
      [
        "Option B quoted-window check",
        "Within entered window (not a guarantee)"
      ]
    ],
    "changes": [
      {
        "label": "Desired delivery window from shipment date",
        "kind": "number",
        "value": "5"
      }
    ],
    "after": [
      [
        "Option A quoted-window check",
        "Within entered window (not a guarantee)"
      ]
    ],
    "blank": "Option A quoted postage",
    "default": "8"
  },
  {
    "slug": "aumento-pago-hipoteca-deficit-escrow",
    "href": "/es/guides/aumento-pago-hipoteca-deficit-escrow",
    "loc": "es",
    "initial": [
      [
        "Pago anterior estimado",
        "$1,600.00"
      ],
      [
        "Nuevo aporte permanente a escrow",
        "$450.00"
      ],
      [
        "Cambio permanente de escrow",
        "$50.00"
      ],
      [
        "Pago temporal del déficit",
        "$100.00"
      ],
      [
        "Nuevo pago estimado",
        "$1,750.00"
      ],
      [
        "Pago después del déficit (sin otros cambios)",
        "$1,650.00"
      ],
      [
        "Pago real menos pago estimado",
        "$0.00"
      ]
    ],
    "changes": [
      {
        "label": "Meses de amortización del déficit",
        "kind": "number",
        "value": "24"
      }
    ],
    "after": [
      [
        "Pago temporal del déficit",
        "$50.00"
      ],
      [
        "Nuevo pago estimado",
        "$1,700.00"
      ],
      [
        "Pago real menos pago estimado",
        "$50.00"
      ]
    ],
    "blank": "Capital e intereses mensuales",
    "default": "1200"
  },
  {
    "slug": "costo-aire-acondicionado-ventana-vs-portatil",
    "href": "/es/guides/costo-aire-acondicionado-ventana-vs-portatil",
    "loc": "es",
    "initial": [
      [
        "Energía anual de ventana",
        "390 kWh"
      ],
      [
        "Energía anual portátil",
        "800 kWh"
      ],
      [
        "Costo total de ventana",
        "$740.00"
      ],
      [
        "Costo total portátil",
        "$1,300.00"
      ],
      [
        "Costo portátil menos costo de ventana",
        "$560.00"
      ]
    ],
    "changes": [
      {
        "label": "Tarifa eléctrica",
        "kind": "number",
        "value": "0.3"
      }
    ],
    "after": [
      [
        "Costo total de ventana",
        "$935.00"
      ],
      [
        "Costo total portátil",
        "$1,700.00"
      ],
      [
        "Costo portátil menos costo de ventana",
        "$765.00"
      ]
    ],
    "blank": "Potencia media del equipo de ventana",
    "default": "650"
  },
  {
    "slug": "hibrido-vs-gasolina-punto-equilibrio",
    "href": "/es/guides/hibrido-vs-gasolina-punto-equilibrio",
    "loc": "es",
    "initial": [
      [
        "Ahorro neto anual del híbrido",
        "$800.00"
      ],
      [
        "Galones anuales del carro de gasolina",
        "500 gal"
      ],
      [
        "Galones anuales del híbrido",
        "300 gal"
      ],
      [
        "Ahorro anual de combustible",
        "$800.00"
      ],
      [
        "Tiempo simple de recuperación",
        "3.75 años"
      ],
      [
        "Ahorro neto después del sobreprecio en el plazo",
        "$1,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Precio de gasolina",
        "kind": "number",
        "value": "5"
      }
    ],
    "after": [
      [
        "Ahorro neto anual del híbrido",
        "$1,000.00"
      ],
      [
        "Tiempo simple de recuperación",
        "3 años"
      ],
      [
        "Ahorro neto después del sobreprecio en el plazo",
        "$2,000.00"
      ]
    ],
    "blank": "Millas anuales",
    "default": "12000"
  },
  {
    "slug": "comprar-carro-arrendado-o-devolver",
    "href": "/es/guides/comprar-carro-arrendado-o-devolver",
    "loc": "es",
    "initial": [
      [
        "Costo neto futuro de comprar",
        "$14,000.00"
      ],
      [
        "Costo neto de devolver y reemplazar",
        "$15,600.00"
      ],
      [
        "Costo de devolver menos comprar",
        "$1,600.00"
      ],
      [
        "Cotización de compra con cargos",
        "$20,000.00"
      ],
      [
        "Valor de mercado menos cotización de compra",
        "$1,000.00"
      ],
      [
        "Efectivo inicial de compra",
        "$5,000.00"
      ],
      [
        "Efectivo inicial de devolución y reemplazo",
        "$6,500.00"
      ]
    ],
    "changes": [
      {
        "label": "Cargos de devolución por millas, desgaste y disposición",
        "kind": "number",
        "value": "2500"
      }
    ],
    "after": [
      [
        "Costo neto de devolver y reemplazar",
        "$16,600.00"
      ],
      [
        "Costo de devolver menos comprar",
        "$2,600.00"
      ],
      [
        "Efectivo inicial de devolución y reemplazo",
        "$7,500.00"
      ]
    ],
    "blank": "Meses de propiedad desde hoy",
    "default": "36"
  },
  {
    "slug": "costo-fuga-agua-medidor",
    "href": "/es/guides/costo-fuga-agua-medidor",
    "loc": "es",
    "initial": [
      [
        "Agua registrada durante la prueba",
        "4 gal"
      ],
      [
        "Caudal medio observado",
        "2 gal/h"
      ],
      [
        "Volumen diario proyectado",
        "48 gal"
      ],
      [
        "Volumen proyectado en 30 días",
        "1,440 gal"
      ],
      [
        "Volumen proyectado en 365 días",
        "17,520 gal"
      ],
      [
        "Costo variable proyectado en 30 días",
        "$17.28"
      ],
      [
        "Costo variable anual proyectado",
        "$210.24"
      ]
    ],
    "changes": [
      {
        "label": "Lectura final del medidor",
        "kind": "number",
        "value": "1002"
      }
    ],
    "after": [
      [
        "Agua registrada durante la prueba",
        "2 gal"
      ],
      [
        "Caudal medio observado",
        "1 gal/h"
      ],
      [
        "Costo variable proyectado en 30 días",
        "$8.64"
      ],
      [
        "Costo variable anual proyectado",
        "$105.12"
      ]
    ],
    "blank": "Lectura inicial del medidor",
    "default": "1000"
  },
  {
    "slug": "meta-fondo-emergencia-calculadora",
    "href": "/es/guides/meta-fondo-emergencia-calculadora",
    "loc": "es",
    "initial": [
      [
        "Meta de reserva mayor",
        "$20,000.00"
      ],
      [
        "Meta de reserva menor",
        "$11,000.00"
      ],
      [
        "Gastos esenciales mensuales",
        "$3,000.00"
      ],
      [
        "Consumo neto mensual de efectivo",
        "$3,000.00"
      ],
      [
        "Meses cubiertos después de separar la reserva puntual",
        "3.3333 meses"
      ],
      [
        "Faltante para la reserva puntual",
        "$0.00"
      ],
      [
        "Faltante para la meta mayor",
        "$8,000.00"
      ],
      [
        "Meses para alcanzar la meta mayor",
        "16 meses"
      ]
    ],
    "changes": [
      {
        "label": "Aporte mensual al fondo",
        "kind": "number",
        "value": "1000"
      }
    ],
    "after": [
      [
        "Meses para alcanzar la meta mayor",
        "8 meses"
      ]
    ],
    "blank": "Vivienda y servicios esenciales",
    "default": "1600"
  },
  {
    "slug": "transferencia-saldo-tarjeta-punto-equilibrio",
    "href": "/es/guides/transferencia-saldo-tarjeta-punto-equilibrio",
    "loc": "es",
    "initial": [
      [
        "Ahorro en costo de financiación por transferencia",
        "$482.04"
      ],
      [
        "Comisión de transferencia",
        "$180.00"
      ],
      [
        "Intereses de la deuda actual en el plazo",
        "$665.34"
      ],
      [
        "Intereses y comisión de transferencia en el plazo",
        "$183.30"
      ],
      [
        "Saldo final actual",
        "$0.00"
      ],
      [
        "Saldo final transferido",
        "$0.00"
      ],
      [
        "Saldo al vencer la promoción",
        "$180.00"
      ],
      [
        "Pago para liquidar durante la promoción",
        "$515.00"
      ],
      [
        "Primer mes de cruce de costos estimado",
        "3 meses"
      ]
    ],
    "changes": [
      {
        "label": "Presupuesto mensual de pago (igual para ambas opciones)",
        "kind": "number",
        "value": "515"
      }
    ],
    "after": [
      [
        "Saldo al vencer la promoción",
        "$0.00"
      ],
      [
        "Intereses y comisión de transferencia en el plazo",
        "$180.00"
      ]
    ],
    "blank": "Saldo a transferir",
    "default": "6000"
  },
  {
    "slug": "refinanciar-hipoteca-punto-equilibrio",
    "href": "/es/guides/refinanciar-hipoteca-punto-equilibrio",
    "loc": "es",
    "initial": [
      [
        "Ahorro en costo de financiación",
        "$13,840.07"
      ],
      [
        "Interés del préstamo actual en el plazo",
        "$55,770.92"
      ],
      [
        "Interés de la refinanciación en el plazo",
        "$36,930.86"
      ],
      [
        "Cargos totales de refinanciación",
        "$5,000.00"
      ],
      [
        "Costo de financiación de la refinanciación",
        "$41,930.86"
      ],
      [
        "Pago mensual actual",
        "$1,432.86"
      ],
      [
        "Pago mensual refinanciado",
        "$1,224.08"
      ],
      [
        "Saldo actual al final del plazo",
        "$169,799.20"
      ],
      [
        "Saldo refinanciado al final del plazo",
        "$165,486.04"
      ],
      [
        "Primer mes de cruce de costos estimado",
        "16 meses"
      ],
      [
        "Efectivo pagado por refinanciación durante el plazo",
        "$76,444.82"
      ]
    ],
    "changes": [
      {
        "label": "Tasa nominal anual actual",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Nueva tasa nominal anual",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Ahorro en costo de financiación",
        "-$5,000.00"
      ],
      [
        "Primer mes de cruce de costos estimado",
        "No se alcanza en el plazo"
      ]
    ],
    "blank": "Capital pendiente de la hipoteca actual",
    "default": "200000"
  },
  {
    "slug": "comparar-ofertas-trabajo-compensacion-total",
    "href": "/es/guides/comparar-ofertas-trabajo-compensacion-total",
    "loc": "es",
    "initial": [
      [
        "A: compensación anual estimada menos gastos de trabajo",
        "$92,000.00"
      ],
      [
        "B: compensación anual estimada menos gastos de trabajo",
        "$93,500.00"
      ],
      [
        "Diferencia de valor anual B menos A",
        "$1,500.00"
      ],
      [
        "A: compensación bruta en efectivo",
        "$90,000.00"
      ],
      [
        "B: compensación bruta en efectivo",
        "$92,000.00"
      ],
      [
        "A: horas reales trabajadas",
        "1,960 h"
      ],
      [
        "B: horas reales trabajadas",
        "1,920 h"
      ],
      [
        "A: horas de trabajo y traslado",
        "2,205 h"
      ],
      [
        "B: horas de trabajo y traslado",
        "2,040 h"
      ],
      [
        "A: valor estimado por hora de trabajo y traslado",
        "41.7234 USD/h"
      ],
      [
        "B: valor estimado por hora de trabajo y traslado",
        "45.8333 USD/h"
      ]
    ],
    "changes": [
      {
        "label": "A: gastos anuales de traslado y trabajo",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "A: compensación anual estimada menos gastos de trabajo",
        "$95,000.00"
      ],
      [
        "Diferencia de valor anual B menos A",
        "-$1,500.00"
      ]
    ],
    "blank": "A: horas pagadas por semana",
    "default": "40"
  },
  {
    "slug": "comparar-plan-salud-hdhp-ppo",
    "href": "/es/guides/comparar-plan-salud-hdhp-ppo",
    "loc": "es",
    "initial": [
      [
        "HDHP: costo anual bruto seleccionado",
        "$4,600.00"
      ],
      [
        "PPO: costo anual bruto seleccionado",
        "$4,600.00"
      ],
      [
        "HDHP: costo económico neto seleccionado",
        "$3,850.00"
      ],
      [
        "PPO: costo económico neto seleccionado",
        "$4,600.00"
      ],
      [
        "Costo neto PPO menos HDHP",
        "$750.00"
      ],
      [
        "HDHP: gasto del afiliado seleccionado",
        "$3,400.00"
      ],
      [
        "PPO: gasto del afiliado seleccionado",
        "$1,600.00"
      ],
      [
        "HDHP: prima más máximo de bolsillo",
        "$7,200.00"
      ],
      [
        "PPO: prima más máximo de bolsillo",
        "$7,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Gastos anuales permitidos y cubiertos dentro de la red",
        "kind": "number",
        "value": "30000"
      }
    ],
    "after": [
      [
        "HDHP: gasto del afiliado seleccionado",
        "$6,000.00"
      ],
      [
        "PPO: gasto del afiliado seleccionado",
        "$4,000.00"
      ],
      [
        "HDHP: prima más máximo de bolsillo",
        "$7,200.00"
      ],
      [
        "PPO: prima más máximo de bolsillo",
        "$7,000.00"
      ]
    ],
    "blank": "HDHP: primas anuales del empleado",
    "default": "1200"
  },
  {
    "slug": "reparar-o-reemplazar-carro",
    "href": "/es/guides/reparar-o-reemplazar-carro",
    "loc": "es",
    "initial": [
      [
        "Costo de conservar: reparaciones menores",
        "$8,500.00"
      ],
      [
        "Costo de conservar: reparaciones mayores",
        "$11,500.00"
      ],
      [
        "Costo de reemplazar",
        "$9,000.00"
      ],
      [
        "Reemplazar menos conservar (menor)",
        "$500.00"
      ],
      [
        "Reemplazar menos conservar (mayor)",
        "-$2,500.00"
      ],
      [
        "Pago mensual del reemplazo",
        "$300.00"
      ],
      [
        "Deuda del reemplazo al final del plazo",
        "$7,200.00"
      ],
      [
        "Efectivo inicial del reemplazo neto de venta",
        "$0.00"
      ],
      [
        "Reparaciones futuras con costo estimado igual",
        "$1,500.00"
      ]
    ],
    "changes": [
      {
        "label": "Reparaciones futuras: escenario menor",
        "kind": "number",
        "value": "2000"
      }
    ],
    "after": [
      [
        "Costo de conservar: reparaciones menores",
        "$9,500.00"
      ],
      [
        "Reemplazar menos conservar (menor)",
        "-$500.00"
      ]
    ],
    "blank": "Meses de comparación",
    "default": "36"
  },
  {
    "slug": "mejorar-router-o-plan-internet",
    "href": "/es/guides/mejorar-router-o-plan-internet",
    "loc": "es",
    "initial": [
      [
        "Primera vía de diagnóstico",
        "Investiga primero la vía Wi-Fi"
      ],
      [
        "Margen de velocidad por cable frente a demanda",
        "130 Mbps"
      ],
      [
        "Margen de Wi-Fi frente a demanda",
        "-70 Mbps"
      ],
      [
        "Diferencia entre medición por cable y Wi-Fi",
        "200 Mbps"
      ],
      [
        "Costo del router en el plazo",
        "$180.00"
      ],
      [
        "Costo adicional del plan en el plazo",
        "$480.00"
      ],
      [
        "Margen anunciado del plan propuesto",
        "450 Mbps"
      ],
      [
        "Velocidad por cable como porcentaje de la anunciada",
        "93.3333 %"
      ]
    ],
    "changes": [
      {
        "label": "Velocidad de internet medida por Wi-Fi",
        "kind": "number",
        "value": "180"
      }
    ],
    "after": [
      [
        "Primera vía de diagnóstico",
        "Las mediciones introducidas cubren la demanda estimada"
      ],
      [
        "Margen de Wi-Fi frente a demanda",
        "30 Mbps"
      ]
    ],
    "blank": "Velocidad de descarga anunciada del plan actual",
    "default": "300"
  }
];
const bySlug=slug=>scenarios.find(s=>s.slug===slug);
const field=(tool,label)=>tool.getByLabel(label,{exact:true});
const button=(tool,name)=>tool.getByRole('button',{name,exact:true});
const ready=tool=>tool.locator('[data-nm-result="ready"]');
const names=s=>s.loc==='es'?{calculate:'Calcular resultados',reset:'Restablecer ejemplo',copy:'Copiar resumen'}:{calculate:'Calculate results',reset:'Reset example',copy:'Copy summary'};
async function open(page,s){await page.goto(s.href);const tool=page.locator('#nm-'+s.slug);await expect(tool).toBeVisible();await expect(button(tool,names(s).calculate)).toBeEnabled();return tool;}
async function metric(tool,label,value){await expect(tool.locator(`[data-metric="${label}"]`).getByText(value,{exact:true})).toBeVisible();}
async function results(tool,expected){await expect(ready(tool)).toHaveCount(1);for(const [label,value] of expected)await metric(tool,label,value);}
for(const s of scenarios)test(`functional ${s.slug}`,async({page})=>{
 const t=await open(page,s), n=names(s);await expect(ready(t)).toHaveCount(0);
 await button(t,n.calculate).click();await results(t,s.initial);
 await capturePopulated(page,t,s.slug);
 for(const c of s.changes){const control=field(t,c.label);await expect(control).toBeEnabled();if(c.kind==='select')await control.selectOption(c.value);else await control.fill(c.value);}
 await results(t,s.after);
 await field(t,s.blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,n.copy)).toHaveCount(0);
 await button(t,n.reset).click();await expect(field(t,s.blank)).toHaveValue(s.default);await expect(ready(t)).toHaveCount(0);
 await button(t,n.calculate).click();await results(t,s.initial);
});
test('content9 G: rental fuel bound and free return',async({page})=>{
 const s=bySlug('rental-car-prepaid-fuel-comparison'),t=await open(page,s);await field(t,'Expected fuel consumed from final full tank').fill('17');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await field(t,'Expected fuel consumed from final full tank').fill('0');await metric(t,'Return fuel charge','$0.00');await metric(t,'Unused prepaid fuel','16 gal');
});
test('content9 G: private Spanish mortgage example, viewport and print cleanup',async({page})=>{
 const s=bySlug('aumento-pago-hipoteca-deficit-escrow'), requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??''}));await page.setViewportSize({width:320,height:800});const t=await open(page,s);
 await field(t,'Capital e intereses mensuales').fill('928371');await metric(t,'Nuevo pago estimado','$928,921.00');expect(JSON.stringify(requests)).not.toContain('928371');expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}))).not.toContain('928371');expect(page.url()).not.toContain('928371');
 await button(t,names(s).reset).click();await button(t,names(s).calculate).click();
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Resumen para copiar',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Imprimir resumen').click();await expect(page.locator('[data-nm-print-active]')).toContainText('Nuevo pago estimado: $1,750.00');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
});
test('content9 G: bilingual metadata and noninteractive SSR',async({page,browser,baseURL})=>{
 const s=bySlug('comparar-plan-salud-hdhp-ppo'),t=await open(page,s);await expect(page.locator('html')).toHaveAttribute('lang','es');await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com'+s.href);await field(t,'Gastos anuales permitidos y cubiertos dentro de la red').fill('30000');await results(t,s.after);await expect(t.getByRole('table')).toBeVisible();await expect(t.getByText('Resumen para copiar',{exact:true})).toBeVisible();
 const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto(s.href);await expect(p.getByRole('button',{name:'Calcular resultados',exact:true})).toBeDisabled();await expect(p.getByLabel(s.blank,{exact:true})).toBeDisabled();await expect(p.locator('[data-nm-language-switch]')).toHaveAttribute('href','/guides/hdhp-vs-ppo-cost-calculator');}finally{await ctx.close();}
});
