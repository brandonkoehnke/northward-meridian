import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "repair-or-replace-car-calculator",
    "initial": [
      [
        "Keep cost, lower repairs",
        "$8,500.00"
      ],
      [
        "Keep cost, higher repairs",
        "$11,500.00"
      ],
      [
        "Replace cost",
        "$9,000.00"
      ],
      [
        "Replacement loan at horizon",
        "$7,200.00"
      ]
    ],
    "changes": [
      {
        "label": "Repair quote now",
        "kind": "number",
        "value": "4000"
      }
    ],
    "after": [
      [
        "Keep cost, lower repairs",
        "$9,500.00"
      ],
      [
        "Replace cost",
        "$9,000.00"
      ]
    ],
    "blank": "Repair quote now",
    "default": "3000"
  },
  {
    "slug": "lease-vs-buy-car-calculator",
    "initial": [
      [
        "Lease total net cost",
        "$22,000.00"
      ],
      [
        "Purchase total net cost",
        "$15,400.00"
      ],
      [
        "Lease excess mileage charge",
        "$1,500.00"
      ],
      [
        "Purchase remaining loan",
        "$8,400.00"
      ]
    ],
    "changes": [
      {
        "label": "Expected total lease miles",
        "kind": "number",
        "value": "36000"
      }
    ],
    "after": [
      [
        "Lease excess mileage charge",
        "$0.00"
      ],
      [
        "Lease total net cost",
        "$20,500.00"
      ]
    ],
    "blank": "Lease and purchase comparison months",
    "default": "36"
  },
  {
    "slug": "ev-vs-gas-car-cost-calculator",
    "initial": [
      [
        "EV ownership cost",
        "$31,600.00"
      ],
      [
        "Gas ownership cost",
        "$33,000.00"
      ],
      [
        "Annual EV energy cost",
        "$720.00"
      ],
      [
        "Annual gas fuel cost",
        "$1,400.00"
      ]
    ],
    "changes": [
      {
        "label": "Share of billed energy at public chargers",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Annual EV energy cost",
        "$1,440.00"
      ],
      [
        "EV ownership cost",
        "$35,200.00"
      ]
    ],
    "blank": "Gas car fuel economy",
    "default": "30"
  },
  {
    "slug": "new-vs-used-car-cost-calculator",
    "initial": [
      [
        "New car total net cost",
        "$21,000.00"
      ],
      [
        "Used car total net cost",
        "$20,600.00"
      ],
      [
        "New ending loan",
        "$5,000.00"
      ],
      [
        "Used ending loan",
        "$3,200.00"
      ]
    ],
    "changes": [
      {
        "label": "Used car extra repair allowance over horizon",
        "kind": "number",
        "value": "3000"
      }
    ],
    "after": [
      [
        "Used car total net cost",
        "$21,600.00"
      ],
      [
        "New minus used cost",
        "-$600.00"
      ]
    ],
    "blank": "New car out-the-door price",
    "default": "35000"
  },
  {
    "slug": "auto-loan-term-comparison-calculator",
    "initial": [
      [
        "60-month payment",
        "$487.19"
      ],
      [
        "72-month payment",
        "$417.64"
      ],
      [
        "84-month payment",
        "$368.14"
      ],
      [
        "60-month remaining balance",
        "$10,992.33"
      ],
      [
        "72-month remaining balance",
        "$13,728.15"
      ],
      [
        "84-month remaining balance",
        "$15,675.33"
      ]
    ],
    "changes": [
      {
        "label": "Inspect balance after this month",
        "kind": "number",
        "value": "60"
      }
    ],
    "after": [
      [
        "60-month remaining balance",
        "$0.00"
      ],
      [
        "72-month remaining balance",
        "$4,852.49"
      ],
      [
        "84-month remaining balance",
        "$8,306.19"
      ]
    ],
    "blank": "Amount financed",
    "default": "25200"
  },
  {
    "slug": "hybrid-vs-gas-break-even-calculator",
    "initial": [
      [
        "Annual net hybrid savings",
        "$800.00"
      ],
      [
        "Gas car annual gallons",
        "500 gal"
      ],
      [
        "Hybrid annual gallons",
        "300 gal"
      ],
      [
        "Simple premium payback",
        "3.75 years"
      ]
    ],
    "changes": [
      {
        "label": "Gasoline price",
        "kind": "number",
        "value": "3"
      }
    ],
    "after": [
      [
        "Annual net hybrid savings",
        "$600.00"
      ],
      [
        "Simple premium payback",
        "5 years"
      ]
    ],
    "blank": "Gas car city MPG",
    "default": "20"
  },
  {
    "slug": "lease-buyout-vs-return-calculator",
    "initial": [
      [
        "Buyout forward net cost",
        "$14,000.00"
      ],
      [
        "Return and replace net cost",
        "$15,600.00"
      ],
      [
        "Buyout ending loan",
        "$3,750.00"
      ],
      [
        "Market value minus all-in buyout",
        "$1,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Return mileage, wear and disposition charges",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Return and replace net cost",
        "$14,100.00"
      ],
      [
        "Return minus buyout cost",
        "$100.00"
      ]
    ],
    "blank": "Contractual buyout price",
    "default": "19000"
  },
  {
    "slug": "cash-vs-finance-car-calculator",
    "initial": [
      [
        "Finance terminal cash advantage",
        "-$2,643.69"
      ],
      [
        "Cash retained at signing by financing",
        "$20,000.00"
      ],
      [
        "Remaining loan at horizon",
        "$8,724.07"
      ]
    ],
    "changes": [
      {
        "label": "Additional financing fees paid upfront",
        "kind": "number",
        "value": "1000"
      }
    ],
    "after": [
      [
        "Finance terminal cash advantage",
        "-$3,643.69"
      ],
      [
        "Nominal finance cost minus cash price",
        "$3,643.69"
      ]
    ],
    "blank": "Cash out-the-door price",
    "default": "30000"
  },
  {
    "slug": "car-down-payment-vs-cash-calculator",
    "initial": [
      [
        "Remaining cash A",
        "$13,000.00"
      ],
      [
        "Remaining cash B",
        "$6,000.00"
      ],
      [
        "Reserve shortfall A",
        "$0.00"
      ],
      [
        "Reserve shortfall B",
        "$4,000.00"
      ],
      [
        "Interest difference A minus B",
        "$1,369.95"
      ]
    ],
    "changes": [
      {
        "label": "Down payment B",
        "kind": "number",
        "value": "8000"
      }
    ],
    "after": [
      [
        "Remaining cash B",
        "$10,000.00"
      ],
      [
        "Reserve shortfall B",
        "$0.00"
      ]
    ],
    "blank": "Out-the-door purchase price",
    "default": "30000"
  },
  {
    "slug": "drop-collision-comprehensive-calculator",
    "initial": [
      [
        "Premium savings over horizon",
        "$1,200.00"
      ],
      [
        "Modeled insurer payment forgone",
        "$4,000.00"
      ],
      [
        "Net savings after one modeled loss",
        "-$2,800.00"
      ],
      [
        "Maximum simplified payment",
        "$6,000.00"
      ]
    ],
    "changes": [
      {
        "label": "One modeled covered loss amount",
        "kind": "number",
        "value": "2000"
      }
    ],
    "after": [
      [
        "Modeled insurer payment forgone",
        "$1,000.00"
      ],
      [
        "Net savings after one modeled loss",
        "$200.00"
      ]
    ],
    "blank": "Vehicle actual cash value estimate",
    "default": "7000"
  },
  {
    "slug": "tire-diameter-speedometer-error-calculator",
    "initial": [
      [
        "Reference diameter",
        "801.7 mm"
      ],
      [
        "Proposed diameter",
        "842.2 mm"
      ],
      [
        "Nominal radius change",
        "20.25 mm"
      ],
      [
        "Nominal actual speed",
        "63.0311 mph"
      ]
    ],
    "changes": [
      {
        "label": "Proposed tire size",
        "kind": "text",
        "value": "265/65R18"
      }
    ],
    "after": [
      [
        "Nominal diameter change",
        "0 %"
      ],
      [
        "Nominal actual speed",
        "60 mph"
      ],
      [
        "Nominal radius change",
        "0 mm"
      ]
    ],
    "blank": "Reference tire size",
    "default": "265/65R18"
  },
  {
    "slug": "car-battery-parasitic-drain-calculator",
    "initial": [
      [
        "Estimated time to entered allowance",
        "360 h"
      ],
      [
        "Time to allowance in days",
        "15 days"
      ],
      [
        "Amp-hours removed during parking",
        "8.4 Ah"
      ],
      [
        "Remaining allowance",
        "9.6 Ah"
      ]
    ],
    "changes": [
      {
        "label": "Measured steady key-off current",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Estimated time to entered allowance",
        "180 h"
      ],
      [
        "Remaining allowance",
        "1.2 Ah"
      ]
    ],
    "blank": "Estimated battery capacity",
    "default": "60"
  },
  {
    "slug": "appliance-running-cost-calculator",
    "initial": [
      [
        "Annual electricity cost",
        "$131.40"
      ],
      [
        "Annual consumption",
        "730 kWh"
      ],
      [
        "Daily consumption on operating days",
        "2 kWh"
      ]
    ],
    "changes": [
      {
        "label": "Active duty cycle during scheduled hours",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Annual consumption",
        "1,460 kWh"
      ],
      [
        "Annual electricity cost",
        "$262.80"
      ]
    ],
    "blank": "Active appliance power",
    "default": "1000"
  },
  {
    "slug": "home-battery-vs-generator-calculator",
    "initial": [
      [
        "Battery unmet hours per event",
        "2 h"
      ],
      [
        "Generator unmet hours per event",
        "0 h"
      ],
      [
        "Battery recharge cost per event",
        "$1.67"
      ],
      [
        "Generator fuel cost per event",
        "$18.00"
      ],
      [
        "Battery modeled horizon cost",
        "$10,550.00"
      ],
      [
        "Generator modeled horizon cost",
        "$7,540.00"
      ]
    ],
    "changes": [
      {
        "label": "Battery usable delivered energy at start",
        "kind": "number",
        "value": "12"
      }
    ],
    "after": [
      [
        "Battery unmet hours per event",
        "0 h"
      ],
      [
        "Requested service status",
        "Both cover requested duration"
      ],
      [
        "Battery modeled horizon cost",
        "$10,560.00"
      ]
    ],
    "blank": "Estimated average backed-up load",
    "default": "1"
  },
  {
    "slug": "refrigerator-replacement-energy-payback",
    "initial": [
      [
        "Annual electricity savings",
        "$100.00"
      ],
      [
        "Annual energy savings",
        "500 kWh"
      ],
      [
        "Net replacement outlay",
        "$900.00"
      ],
      [
        "Simple payback",
        "9 years"
      ],
      [
        "Horizon net energy savings",
        "$100.00"
      ]
    ],
    "changes": [
      {
        "label": "Replacement annual energy",
        "kind": "number",
        "value": "600"
      }
    ],
    "after": [
      [
        "Annual electricity savings",
        "$60.00"
      ],
      [
        "Simple payback",
        "15 years"
      ]
    ],
    "blank": "Existing appliance annual energy",
    "default": "900"
  },
  {
    "slug": "window-replacement-energy-payback",
    "initial": [
      [
        "Additional replacement cost",
        "$10,000.00"
      ],
      [
        "Payback at higher annual savings",
        "25 years"
      ],
      [
        "Payback at lower annual savings",
        "66.6667 years"
      ],
      [
        "Horizon advantage, higher savings",
        "-$2,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Replacement installed quote",
        "kind": "number",
        "value": "10000"
      }
    ],
    "after": [
      [
        "Additional replacement cost",
        "$8,000.00"
      ],
      [
        "Payback at higher annual savings",
        "20 years"
      ],
      [
        "Horizon advantage, higher savings",
        "$0.00"
      ]
    ],
    "blank": "Repair quote",
    "default": "2000"
  },
  {
    "slug": "hvac-repair-vs-replace-calculator",
    "initial": [
      [
        "Repair lower horizon cost",
        "$17,800.00"
      ],
      [
        "Repair higher horizon cost",
        "$21,000.00"
      ],
      [
        "Replacement lower horizon cost",
        "$20,200.00"
      ],
      [
        "Replacement higher horizon cost",
        "$23,400.00"
      ],
      [
        "Cost range relationship",
        "Ranges overlap or touch"
      ]
    ],
    "changes": [
      {
        "label": "Replacement installed quote",
        "kind": "number",
        "value": "8000"
      }
    ],
    "after": [
      [
        "Replacement lower horizon cost",
        "$17,200.00"
      ],
      [
        "Replacement higher horizon cost",
        "$20,400.00"
      ]
    ],
    "blank": "Comparison horizon",
    "default": "8"
  },
  {
    "slug": "heat-pump-vs-gas-furnace-cost",
    "initial": [
      [
        "Effective heat-weighted COP",
        "2.6923"
      ],
      [
        "Heat pump electricity",
        "6,531.5693 kWh"
      ],
      [
        "Gas input energy",
        "631.5789 therms"
      ],
      [
        "Annual gas cost including entered avoidable charge",
        "$947.37"
      ]
    ],
    "changes": [
      {
        "label": "Delivered heat share at colder condition",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Effective heat-weighted COP",
        "2"
      ],
      [
        "Heat pump electricity",
        "8,792.4971 kWh"
      ]
    ],
    "blank": "Gas furnace AFUE",
    "default": "95"
  },
  {
    "slug": "propane-vs-electric-heating-cost",
    "initial": [
      [
        "Propane cost per delivered MMBtu",
        "$30.37"
      ],
      [
        "Resistance cost per delivered MMBtu",
        "$52.75"
      ],
      [
        "Heat pump cost per delivered MMBtu",
        "$17.58"
      ]
    ],
    "changes": [
      {
        "label": "Electric heat pump effective COP",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Heat pump cost per delivered MMBtu",
        "$52.75"
      ]
    ],
    "blank": "Propane appliance delivered efficiency",
    "default": "90"
  },
  {
    "slug": "air-sealing-insulation-payback",
    "initial": [
      [
        "Air sealing only payback",
        "6.6667 years"
      ],
      [
        "Insulation only payback",
        "10 years"
      ],
      [
        "Combined project payback",
        "9.5556 years"
      ],
      [
        "Combined project horizon net savings",
        "$2,450.00"
      ],
      [
        "Combined minus sum of separate savings",
        "-80 USD/year"
      ]
    ],
    "changes": [
      {
        "label": "Combined annual savings estimate",
        "kind": "number",
        "value": "500"
      }
    ],
    "after": [
      [
        "Combined project payback",
        "8.6 years"
      ],
      [
        "Combined project horizon net savings",
        "$3,200.00"
      ]
    ],
    "blank": "Current annual energy spending affected by project",
    "default": "2000"
  }
];
async function open(page,slug){
 await page.goto('/guides/'+slug);const tool=page.locator('#nm-'+slug);
 await expect(tool).toBeVisible();await expect(tool.getByRole('button',{name:'Calculate results',exact:true})).toBeEnabled();return tool;
}
const field=(tool,label)=>tool.getByLabel(label,{exact:true});
const button=(tool,name)=>tool.getByRole('button',{name,exact:true});
const ready=tool=>tool.locator('[data-nm-result="ready"]');
async function metric(tool,label,value){await expect(tool.locator(`[data-metric="${label}"]`).getByText(value,{exact:true})).toBeVisible();}
async function results(tool,expected){await expect(ready(tool)).toHaveCount(1);for(const [label,value] of expected)await metric(tool,label,value);}
for(const scenario of scenarios)test(`functional ${scenario.slug}`,async({page})=>{
 const tool=await open(page,scenario.slug);await expect(ready(tool)).toHaveCount(0);
 await button(tool,'Calculate results').click();await results(tool,scenario.initial);
 await capturePopulated(page,tool,scenario.slug);
 for(const change of scenario.changes){const control=field(tool,change.label);await expect(control).toBeEnabled();if(change.kind==='select')await control.selectOption(change.value);else await control.fill(change.value);}
 await results(tool,scenario.after);
 await field(tool,scenario.blank).fill('');await expect(ready(tool)).toHaveCount(0);await expect(tool.getByRole('alert')).toBeVisible();await expect(button(tool,'Copy summary')).toHaveCount(0);
 await button(tool,'Reset example').click();await expect(field(tool,scenario.blank)).toHaveValue(scenario.default);await expect(ready(tool)).toHaveCount(0);
 await button(tool,'Calculate results').click();await results(tool,scenario.initial);
});
test('content9 E: matched horizon financing and lease equity',async({page})=>{
 let t=await open(page,'auto-loan-term-comparison-calculator');await button(t,'Calculate results').click();await metric(t,'60-month payment','$487.19');await metric(t,'84-month lifetime interest','$5,723.39');await field(t,'Inspect balance after this month').fill('84');await metric(t,'84-month remaining balance','$0.00');
 t=await open(page,'lease-vs-buy-car-calculator');await button(t,'Calculate results').click();await metric(t,'Purchase terminal equity','$7,600.00');await field(t,'Expected total lease miles').fill('36000');await metric(t,'Lease excess mileage charge','$0.00');await field(t,'Purchase down payment').fill('27000');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toContainText('Down payment');
});
test('content9 E: zero return and no positive payback',async({page})=>{
 let t=await open(page,'cash-vs-finance-car-calculator');await field(t,'Annual note interest rate').fill('0');await metric(t,'Finance terminal cash advantage','$0.00');await field(t,'Additional financing fees paid upfront').fill('1000');await metric(t,'Finance terminal cash advantage','-$1,000.00');
 t=await open(page,'hybrid-vs-gas-break-even-calculator');await field(t,'Gasoline price').fill('0');await metric(t,'Simple premium payback','No positive annual savings');await field(t,'Hybrid net purchase premium').fill('0');await metric(t,'Simple premium payback','0 years');
});
test('content9 E: appliance modes hide inactive input and retain valid result',async({page})=>{
 const t=await open(page,'appliance-running-cost-calculator');await field(t,'Energy calculation method').selectOption('meter');await expect(field(t,'Active appliance power')).toHaveCount(0);await metric(t,'Annual electricity cost','$131.40');await field(t,'Metered energy').fill('40');await metric(t,'Annual electricity cost','$262.80');await field(t,'Meter observation duration').fill('0');await expect(ready(t)).toHaveCount(0);await field(t,'Energy calculation method').selectOption('watts');await metric(t,'Annual electricity cost','$131.40');await expect(field(t,'Metered energy')).toHaveCount(0);
});
test('content9 E: outage service and insurance contract states',async({page})=>{
 let t=await open(page,'home-battery-vs-generator-calculator');await button(t,'Calculate results').click();await metric(t,'Requested service status','At least one has unmet hours');await field(t,'Battery usable delivered energy at start').fill('12');await metric(t,'Requested service status','Both cover requested duration');await field(t,'Fuel available per event').fill('0');await metric(t,'Generator unmet hours per event','12 h');
 t=await open(page,'drop-collision-comprehensive-calculator');await field(t,'Lender or lease requires this coverage?').selectOption('yes');await metric(t,'Contract requirement status','Required by entered contract');await field(t,'Applicable deductible').fill('8000');await metric(t,'Modeled insurer payment forgone','$0.00');
});
test('content9 E: tire input privacy, small viewport and print cleanup',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??''}));await page.setViewportSize({width:320,height:800});const t=await open(page,'tire-diameter-speedometer-error-calculator');await field(t,'Proposed tire size').fill('LT275/70R18');await metric(t,'Proposed diameter','842.2 mm');await field(t,'Proposed tire size').fill('NM_PRIVATE_TIRE_92741');await expect(ready(t)).toHaveCount(0);expect(JSON.stringify(requests)).not.toContain('NM_PRIVATE_TIRE_92741');expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}))).not.toContain('NM_PRIVATE_TIRE_92741');expect(page.url()).not.toContain('92741');await field(t,'Proposed tire size').fill('265/65R18');await metric(t,'Nominal actual speed','60 mph');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText('Nominal actual speed: 60 mph');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
});
test('content9 E: household energy task and noninteractive SSR',async({page,browser,baseURL})=>{
 await page.goto('/tools');const tasks=page.getByLabel('Filter by task',{exact:true});await expect(tasks).toBeEnabled();await tasks.selectOption('compare-home-energy');await expect(page.locator('a[data-nm-directory-entry="tools-en"][href="/guides/heat-pump-vs-gas-furnace-cost#nm-heat-pump-vs-gas-furnace-cost"]')).toBeVisible();const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto('/guides/heat-pump-vs-gas-furnace-cost');await expect(p.getByRole('button',{name:'Calculate results',exact:true})).toBeDisabled();await expect(p.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com/guides/heat-pump-vs-gas-furnace-cost');}finally{await ctx.close();}
});
