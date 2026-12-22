import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "thread-pitch-tpi-converter",
    "initial": [
      [
        "Pitch",
        "1.27 mm"
      ],
      [
        "Threads per inch",
        "20 TPI"
      ],
      [
        "Lead per revolution",
        "1.27 mm/rev"
      ]
    ],
    "changes": [
      {
        "label": "Thread starts",
        "kind": "number",
        "value": "2"
      }
    ],
    "after": [
      [
        "Lead per revolution",
        "2.54 mm/rev"
      ]
    ],
    "blank": "Known value",
    "default": "20"
  },
  {
    "slug": "tolerance-stackup-calculator",
    "initial": [
      [
        "Nominal gap",
        "10 mm"
      ],
      [
        "Worst-case minimum",
        "9.75 mm"
      ],
      [
        "Worst-case maximum",
        "10.35 mm"
      ],
      [
        "Worst-case requirement",
        "Within entered interval"
      ],
      [
        "Independent RSS standard deviation",
        "0.0374166 mm"
      ]
    ],
    "changes": [
      {
        "label": "Required minimum gap",
        "kind": "number",
        "value": "9.8"
      }
    ],
    "after": [
      [
        "Worst-case requirement",
        "Outside entered interval"
      ]
    ],
    "blank": "Contributors: sign, nominal, minus, plus, sigma (mm)",
    "default": "+,100,0.1,0.2,0.03\n-,60,0.05,0.1,0.02\n-,30,0.1,0.05,0.01"
  },
  {
    "slug": "lead-screw-step-resolution-calculator",
    "initial": [
      [
        "Command increments per mm",
        "1,280"
      ],
      [
        "Motor speed",
        "1,200 RPM"
      ],
      [
        "Theoretical increment",
        "0.7813 µm"
      ],
      [
        "Pulse frequency",
        "64,000 Hz"
      ]
    ],
    "changes": [
      {
        "label": "Motor turns per screw turn",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Command increments per mm",
        "640"
      ],
      [
        "Motor speed",
        "600 RPM"
      ]
    ],
    "blank": "Screw lead",
    "default": "5"
  },
  {
    "slug": "compound-gear-ratio-calculator",
    "initial": [
      [
        "Overall reduction ratio",
        "6"
      ],
      [
        "Output speed",
        "200 RPM"
      ],
      [
        "Output direction",
        "Same"
      ],
      [
        "Modeled output torque",
        "43.2 N·m"
      ]
    ],
    "changes": [
      {
        "label": "Gear stages: driver teeth, driven teeth, efficiency (%)",
        "kind": "textarea",
        "value": "20,60,90"
      }
    ],
    "after": [
      [
        "Overall reduction ratio",
        "3"
      ],
      [
        "Output speed",
        "400 RPM"
      ],
      [
        "Output direction",
        "Opposite"
      ],
      [
        "Modeled output torque",
        "27 N·m"
      ]
    ],
    "blank": "Gear stages: driver teeth, driven teeth, efficiency (%)",
    "default": "20,60,90\n15,30,80"
  },
  {
    "slug": "pulley-belt-speed-calculator",
    "initial": [
      [
        "Driven speed",
        "600 RPM"
      ],
      [
        "Reduction ratio",
        "2"
      ],
      [
        "Belt speed",
        "6.2832 m/s"
      ],
      [
        "Ideal open belt pitch length",
        "1,277.4971 mm"
      ]
    ],
    "changes": [
      {
        "label": "Driven pitch diameter",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Driven speed",
        "1,200 RPM"
      ],
      [
        "Ideal open belt pitch length",
        "1,114.1593 mm"
      ]
    ],
    "blank": "Driver pitch diameter",
    "default": "100"
  },
  {
    "slug": "thermal-expansion-fit-calculator",
    "initial": [
      [
        "Opening change",
        "0.115 mm"
      ],
      [
        "Mating part change",
        "0.06 mm"
      ],
      [
        "Final clearance",
        "0.075 mm"
      ]
    ],
    "changes": [
      {
        "label": "Opening temperature change",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Mating part temperature change",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Final clearance",
        "0.02 mm"
      ]
    ],
    "blank": "Initial opening diameter",
    "default": "50.02"
  },
  {
    "slug": "hole-pin-clearance-calculator",
    "initial": [
      [
        "Minimum diametral clearance",
        "0.02 mm"
      ],
      [
        "Maximum diametral clearance",
        "0.07 mm"
      ],
      [
        "Fit interval classification",
        "Clearance throughout"
      ]
    ],
    "changes": [
      {
        "label": "Maximum pin diameter",
        "kind": "number",
        "value": "10.04"
      }
    ],
    "after": [
      [
        "Minimum diametral clearance",
        "-0.02 mm"
      ],
      [
        "Fit interval classification",
        "Transition: both possible"
      ]
    ],
    "blank": "Minimum hole diameter",
    "default": "10.02"
  },
  {
    "slug": "machining-speed-feed-converter",
    "initial": [
      [
        "Spindle speed",
        "1,000 RPM"
      ],
      [
        "Surface speed",
        "31.4159 m/min"
      ],
      [
        "Table feed",
        "200 mm/min"
      ]
    ],
    "changes": [
      {
        "label": "Known speed",
        "kind": "number",
        "value": "2000"
      }
    ],
    "after": [
      [
        "Spindle speed",
        "2,000 RPM"
      ],
      [
        "Table feed",
        "400 mm/min"
      ]
    ],
    "blank": "Effective cutting diameter",
    "default": "10"
  },
  {
    "slug": "drill-point-length-calculator",
    "initial": [
      [
        "Ideal point length",
        "5 mm"
      ],
      [
        "Tip depth",
        "25 mm"
      ],
      [
        "Full-diameter depth",
        "20 mm"
      ],
      [
        "Stock geometry",
        "Tip remains within stock"
      ]
    ],
    "changes": [
      {
        "label": "Known depth below surface",
        "kind": "number",
        "value": "30"
      }
    ],
    "after": [
      [
        "Tip depth",
        "35 mm"
      ],
      [
        "Stock geometry",
        "Full diameter reaches far surface"
      ]
    ],
    "blank": "Drill diameter",
    "default": "10"
  },
  {
    "slug": "spring-rate-series-parallel-calculator",
    "initial": [
      [
        "Equivalent spring rate",
        "12 N/mm"
      ],
      [
        "Assembly deflection",
        "10 mm"
      ],
      [
        "Ideal stored energy",
        "0.6 J"
      ]
    ],
    "changes": [
      {
        "label": "Arrangement",
        "kind": "select",
        "value": "parallel"
      }
    ],
    "after": [
      [
        "Equivalent spring rate",
        "50 N/mm"
      ],
      [
        "Assembly deflection",
        "2.4 mm"
      ]
    ],
    "blank": "Spring rates in N/mm",
    "default": "20\n30"
  },
  {
    "slug": "motion-profile-time-distance-calculator",
    "initial": [
      [
        "Profile shape",
        "Trapezoidal"
      ],
      [
        "Total move time",
        "2.5 s"
      ],
      [
        "Cruise distance",
        "750 mm"
      ],
      [
        "Peak speed",
        "500 mm/s"
      ]
    ],
    "changes": [
      {
        "label": "Travel distance",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Profile shape",
        "Triangular"
      ],
      [
        "Total move time",
        "0.6325 s"
      ],
      [
        "Peak speed",
        "316.2278 mm/s"
      ]
    ],
    "blank": "Travel distance",
    "default": "1000"
  },
  {
    "slug": "cycle-time-throughput-oee-calculator",
    "initial": [
      [
        "OEE",
        "79.1667 %"
      ],
      [
        "Availability",
        "87.5 %"
      ],
      [
        "Performance",
        "95.2381 %"
      ],
      [
        "Quality",
        "95 %"
      ],
      [
        "Good throughput",
        "95 units/h"
      ]
    ],
    "changes": [
      {
        "label": "First-pass good units",
        "kind": "number",
        "value": "720"
      }
    ],
    "after": [
      [
        "OEE",
        "75 %"
      ],
      [
        "Quality",
        "90 %"
      ]
    ],
    "blank": "Planned production time",
    "default": "480"
  },
  {
    "slug": "production-line-bottleneck-calculator",
    "initial": [
      [
        "Modeled line capacity",
        "96 units/h"
      ],
      [
        "Limiting stage(s)",
        "Assembly"
      ],
      [
        "Modeled window output",
        "768 units"
      ],
      [
        "Capacity headroom",
        "68 units"
      ]
    ],
    "changes": [
      {
        "label": "Required units in window",
        "kind": "number",
        "value": "800"
      }
    ],
    "after": [
      [
        "Capacity headroom",
        "-32 units"
      ],
      [
        "Demand status",
        "Below entered demand"
      ]
    ],
    "blank": "Stations: label, cycle seconds, parallel units, availability (%)",
    "default": "Cut,30,1,90\nAssembly,60,2,80\nPack,20,1,95"
  },
  {
    "slug": "sensor-two-point-calibration-calculator",
    "initial": [
      [
        "Corrected or entered reference",
        "50"
      ],
      [
        "Slope (indication/reference)",
        "1"
      ],
      [
        "Indication intercept",
        "2"
      ],
      [
        "Reference interval status",
        "Inside entered interval"
      ]
    ],
    "changes": [
      {
        "label": "New reading or reference",
        "kind": "number",
        "value": "112"
      }
    ],
    "after": [
      [
        "Corrected or entered reference",
        "110"
      ],
      [
        "Reference interval status",
        "Extrapolation"
      ]
    ],
    "blank": "Reference value at point 1",
    "default": "0"
  },
  {
    "slug": "vfd-energy-savings-payback-calculator",
    "initial": [
      [
        "Annual energy savings",
        "12,000 kWh/year"
      ],
      [
        "Net annual savings",
        "1,440 USD/year"
      ],
      [
        "Simple payback",
        "3.4722 years"
      ]
    ],
    "changes": [
      {
        "label": "Electricity energy rate",
        "kind": "number",
        "value": "0.2"
      }
    ],
    "after": [
      [
        "Net annual savings",
        "2,400 USD/year"
      ],
      [
        "Simple payback",
        "2.0833 years"
      ]
    ],
    "blank": "Electricity energy rate",
    "default": "0.12"
  },
  {
    "slug": "motor-electricity-cost-calculator",
    "initial": [
      [
        "Running input power",
        "7.5 kW"
      ],
      [
        "Total annual energy",
        "15,250 kWh/year"
      ],
      [
        "Annual electricity cost",
        "1,830 USD/year"
      ]
    ],
    "changes": [
      {
        "label": "Annual running hours",
        "kind": "number",
        "value": "1000"
      }
    ],
    "after": [
      [
        "Total annual energy",
        "7,750 kWh/year"
      ],
      [
        "Annual electricity cost",
        "930 USD/year"
      ]
    ],
    "blank": "Energy price",
    "default": "0.12"
  },
  {
    "slug": "compressed-air-volume-cost-calculator",
    "initial": [
      [
        "Energy per 1,000 scf",
        "3.3333 kWh"
      ],
      [
        "Standard volume per event",
        "10 scf"
      ],
      [
        "Allocated annual energy",
        "833.3333 kWh/year"
      ],
      [
        "Allocated annual energy cost",
        "100 USD/year"
      ]
    ],
    "changes": [
      {
        "label": "Duration per event",
        "kind": "number",
        "value": "60"
      }
    ],
    "after": [
      [
        "Allocated annual energy cost",
        "200 USD/year"
      ],
      [
        "Standard volume per event",
        "20 scf"
      ]
    ],
    "blank": "Delivered standard flow",
    "default": "100"
  },
  {
    "slug": "forklift-battery-charging-cost-calculator",
    "initial": [
      [
        "AC energy per session",
        "25 kWh"
      ],
      [
        "Fleet daily AC energy",
        "250 kWh/day"
      ],
      [
        "Annual electricity cost",
        "8,750 USD/year"
      ],
      [
        "Aggregate charger-time utilization",
        "100 %"
      ],
      [
        "Aggregate time budget",
        "Within aggregate time only"
      ]
    ],
    "changes": [
      {
        "label": "Available chargers",
        "kind": "number",
        "value": "4"
      }
    ],
    "after": [
      [
        "Aggregate charger-time utilization",
        "125 %"
      ],
      [
        "Aggregate time budget",
        "Insufficient aggregate time"
      ]
    ],
    "blank": "Fleet trucks",
    "default": "10"
  },
  {
    "slug": "pallet-container-cube-utilization-calculator",
    "initial": [
      [
        "Best uniform grid capacity",
        "60"
      ],
      [
        "Boxes placed in grid",
        "50"
      ],
      [
        "Cube utilization",
        "83.3333333 %"
      ],
      [
        "Occupied box volume",
        "1 m³"
      ]
    ],
    "changes": [
      {
        "label": "Boxes to place",
        "kind": "number",
        "value": "70"
      }
    ],
    "after": [
      [
        "Boxes placed in grid",
        "60"
      ],
      [
        "Boxes not placed",
        "10"
      ],
      [
        "Cube utilization",
        "100 %"
      ]
    ],
    "blank": "Usable internal length",
    "default": "1200"
  },
  {
    "slug": "warehouse-travel-distance-savings-calculator",
    "initial": [
      [
        "Current trip time",
        "140 s"
      ],
      [
        "Alternative trip time",
        "120 s"
      ],
      [
        "Annual labor time saved",
        "138.8889 h/year"
      ],
      [
        "Equivalent annual labor value",
        "4,166.6667 USD/year"
      ],
      [
        "Alternative daily time budget",
        "Within aggregate entered time"
      ]
    ],
    "changes": [
      {
        "label": "Alternative complete trip distance",
        "kind": "number",
        "value": "150"
      }
    ],
    "after": [
      [
        "Alternative trip time",
        "160 s"
      ],
      [
        "Annual labor time saved",
        "-138.8889 h/year"
      ]
    ],
    "blank": "Current complete trip distance",
    "default": "120"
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
test('content9 D: signed tolerance and exact fit boundaries',async({page})=>{
 let t=await open(page,'tolerance-stackup-calculator');await button(t,'Calculate results').click();await metric(t,'Worst-case minimum','9.75 mm');await field(t,'Contributors: sign, nominal, minus, plus, sigma (mm)').fill('+,1,0,0,0\n-,1,0,0,');await field(t,'Required minimum gap').fill('0');await field(t,'Required maximum gap').fill('0');await metric(t,'Worst-case requirement','Within entered interval');await metric(t,'Independent RSS standard deviation','Not specified');
 t=await open(page,'hole-pin-clearance-calculator');await field(t,'Minimum hole diameter').fill('10');await metric(t,'Fit interval classification','Clearance or line-to-line');await field(t,'Minimum hole diameter').fill('10.000001');await metric(t,'Minimum diametral clearance','0.000001 mm');await metric(t,'Minimum concentric radial gap','0.0000005 mm');await metric(t,'Fit interval classification','Clearance throughout');
});
test('content9 D: triangular and trapezoidal motion with text equivalents',async({page})=>{
 const t=await open(page,'motion-profile-time-distance-calculator');await button(t,'Calculate results').click();await expect(t.getByRole('img',{name:/Ideal commanded velocity profile/})).toBeVisible();await expect(t.getByRole('row',{name:/End deceleration/})).toBeVisible();await metric(t,'Profile shape','Trapezoidal');await field(t,'Travel distance').fill('250');await metric(t,'Profile shape','Triangular');await metric(t,'Total move time','1 s');await field(t,'Travel distance').fill('251');await metric(t,'Profile shape','Trapezoidal');await metric(t,'Total move time','1.002 s');
});
test('content9 D: measured energy alternatives and charger time limits',async({page})=>{
 let t=await open(page,'vfd-energy-savings-payback-calculator');await field(t,'Comparison method').selectOption('ideal');await metric(t,'Proposed annual energy','15,360 kWh/year');await expect(field(t,'Operating periods: baseline kW, proposed kW, annual hours')).toHaveCount(0);
 t=await open(page,'forklift-battery-charging-cost-calculator');await field(t,'Energy basis').selectOption('meter');await metric(t,'AC energy per session','25 kWh');await field(t,'Available charger window per day').fill('3');await metric(t,'Aggregate time budget','Session exceeds window');await field(t,'Available charger window per day').fill('5');await metric(t,'Aggregate time budget','Insufficient aggregate time');
});
test('content9 D: exact packing counts and mobile print cleanup',async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,'pallet-container-cube-utilization-calculator');const run=button(t,'Calculate results');await run.focus();await expect(run).toBeFocused();await page.keyboard.press('Enter');await metric(t,'Best uniform grid capacity','60');
 for(const label of ['Usable internal length','Usable internal width','Usable stacking height'])await field(t,label).fill('1000000');for(const label of ['Box length','Box width','Box height'])await field(t,label).fill('0.000001');await metric(t,'Best uniform grid capacity','1000000000000000000000000000000000000');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText('1000000000000000000000000000000000000');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
});
test('content9 D: private station labels stay local',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??''}));const t=await open(page,'production-line-bottleneck-calculator');await field(t,'Stations: label, cycle seconds, parallel units, availability (%)').fill('NM_PRIVATE_STATION_918273,30,1,100');await metric(t,'Modeled line capacity','120 units/h');await metric(t,'Limiting stage(s)','NM_PRIVATE_STATION_918273');expect(JSON.stringify(requests)).not.toContain('NM_PRIVATE_STATION_918273');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain('NM_PRIVATE_STATION_918273');expect(page.url()).not.toContain('918273');await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Stations: label, cycle seconds, parallel units, availability (%)')).toHaveValue('Cut,30,1,90\nAssembly,60,2,80\nPack,20,1,95');
});
test('content9 D: industrial-energy lens and noninteractive SSR',async({page,browser,baseURL})=>{
 await page.goto('/tools');const tasks=page.getByLabel('Filter by task',{exact:true});await expect(tasks).toBeEnabled();await tasks.selectOption('industrial-energy');await expect(page.locator('a[data-nm-directory-entry="tools-en"][href="/guides/motor-electricity-cost-calculator#nm-motor-electricity-cost-calculator"]')).toBeVisible();const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto('/guides/motor-electricity-cost-calculator');await expect(p.getByRole('button',{name:'Calculate results',exact:true})).toBeDisabled();await expect(p.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com/guides/motor-electricity-cost-calculator');}finally{await ctx.close();}
});
