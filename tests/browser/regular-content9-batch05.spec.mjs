import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "air-purifier-annual-cost-calculator",
    "initial": [
      [
        "A annual operating cost",
        "$190.08"
      ],
      [
        "B annual operating cost",
        "$115.04"
      ],
      [
        "A annual electricity",
        "350.4 kWh"
      ],
      [
        "B minus A horizon cost",
        "-$275.20"
      ]
    ],
    "changes": [
      {
        "label": "Electricity rate",
        "kind": "number",
        "value": "0.3"
      }
    ],
    "after": [
      [
        "A annual operating cost",
        "$225.12"
      ],
      [
        "B annual operating cost",
        "$132.56"
      ]
    ],
    "blank": "A average operating power",
    "default": "40"
  },
  {
    "slug": "resistance-heater-vs-heat-pump-cost",
    "initial": [
      [
        "Annual operating savings",
        "$640.00"
      ],
      [
        "Heat pump scenario electricity",
        "2,800 kWh"
      ],
      [
        "Operating break-even COP",
        "1"
      ],
      [
        "Horizon net savings",
        "$2,400.00"
      ]
    ],
    "changes": [
      {
        "label": "Heat pump seasonal COP excluding backup",
        "kind": "number",
        "value": "2"
      }
    ],
    "after": [
      [
        "Heat pump scenario electricity",
        "3,600 kWh"
      ],
      [
        "Annual operating savings",
        "$480.00"
      ]
    ],
    "blank": "Heat pump seasonal COP excluding backup",
    "default": "3"
  },
  {
    "slug": "gas-vs-electric-water-heater-cost",
    "initial": [
      [
        "Gas annual consumption",
        "461.5385 therms"
      ],
      [
        "Electric annual consumption",
        "9,255.2601 kWh"
      ],
      [
        "Annual gas cost",
        "$646.15"
      ]
    ],
    "changes": [
      {
        "label": "Calculation method",
        "kind": "select",
        "value": "meter"
      }
    ],
    "after": [
      [
        "Annual gas cost",
        "$644.00"
      ],
      [
        "Annual electric cost",
        "$1,666.80"
      ],
      [
        "Gas annual consumption",
        "460 therms"
      ]
    ],
    "blank": "Natural gas price",
    "default": "1.4"
  },
  {
    "slug": "induction-vs-gas-cooking-cost",
    "initial": [
      [
        "Induction annual energy cost",
        "$50.96"
      ],
      [
        "Gas annual operating cost",
        "$29.12"
      ],
      [
        "Induction minus gas horizon cost",
        "$718.40"
      ]
    ],
    "changes": [
      {
        "label": "Annual gas account charge avoided only if service ends",
        "kind": "number",
        "value": "120"
      }
    ],
    "after": [
      [
        "Gas annual operating cost",
        "$149.12"
      ],
      [
        "Induction minus gas horizon cost",
        "-$481.60"
      ]
    ],
    "blank": "Comparable cooking sessions per week",
    "default": "7"
  },
  {
    "slug": "comfortable-home-affordability-calculator",
    "initial": [
      [
        "Modeled home price ceiling",
        "$472,000.00"
      ],
      [
        "Monthly housing budget",
        "$2,500.00"
      ],
      [
        "Monthly principal and interest room",
        "$1,800.00"
      ],
      [
        "Available down payment",
        "$40,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Monthly non-housing expenses including other debts",
        "kind": "number",
        "value": "3500"
      }
    ],
    "after": [
      [
        "Modeled home price ceiling",
        "$352,000.00"
      ],
      [
        "Monthly principal and interest room",
        "$1,300.00"
      ]
    ],
    "blank": "Monthly take-home household income",
    "default": "6000"
  },
  {
    "slug": "mortgage-refinance-cost-calculator",
    "initial": [
      [
        "Refinance total fees",
        "$5,000.00"
      ],
      [
        "Existing monthly payment",
        "$1,432.86"
      ],
      [
        "Refinance monthly payment",
        "$1,224.08"
      ]
    ],
    "changes": [
      {
        "label": "Existing annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "New annual note rate",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Refinance borrowing cost savings",
        "-$5,000.00"
      ],
      [
        "Existing balance at horizon",
        "$150,000.00"
      ],
      [
        "Refinance balance at horizon",
        "$151,500.00"
      ],
      [
        "First modeled cost crossover",
        "Not reached within horizon"
      ]
    ],
    "blank": "Existing mortgage payoff principal",
    "default": "200000"
  },
  {
    "slug": "emergency-fund-target-calculator",
    "initial": [
      [
        "Higher reserve target",
        "$20,000.00"
      ],
      [
        "Lower reserve target",
        "$11,000.00"
      ],
      [
        "Gap to higher target",
        "$8,000.00"
      ],
      [
        "Runway after separate shock reserve",
        "3.3333 months"
      ],
      [
        "Months to higher target",
        "16 months"
      ]
    ],
    "changes": [
      {
        "label": "Reliable monthly income during disruption",
        "kind": "number",
        "value": "1000"
      }
    ],
    "after": [
      [
        "Higher reserve target",
        "$14,000.00"
      ],
      [
        "Gap to higher target",
        "$2,000.00"
      ],
      [
        "Months to higher target",
        "4 months"
      ]
    ],
    "blank": "Liquid cash reserved for emergencies",
    "default": "12000"
  },
  {
    "slug": "emergency-fund-vs-debt-payoff",
    "initial": [
      [
        "Immediate payoff above reserve",
        "$5,000.00"
      ],
      [
        "Keep-cash ending liquid cash",
        "$18,600.00"
      ]
    ],
    "changes": [
      {
        "label": "Annual debt interest rate",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Keep-cash ending debt",
        "$4,000.00"
      ],
      [
        "Payoff ending debt",
        "$0.00"
      ],
      [
        "Payoff ending liquid cash",
        "$14,600.00"
      ],
      [
        "Payoff net-position advantage",
        "$0.00"
      ]
    ],
    "blank": "Initial available cash",
    "default": "15000"
  },
  {
    "slug": "debt-consolidation-cost-calculator",
    "initial": [
      [
        "Total new fees",
        "$300.00"
      ],
      [
        "Existing initial monthly payment",
        "$482.14"
      ],
      [
        "New required monthly payment",
        "$319.63"
      ]
    ],
    "changes": [
      {
        "label": "Debt A annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Debt B annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "New annual note rate",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Existing ending debt",
        "$0.00"
      ],
      [
        "New ending debt",
        "$3,400.00"
      ],
      [
        "Consolidation borrowing cost savings",
        "-$300.00"
      ]
    ],
    "blank": "Existing debt A balance",
    "default": "6000"
  },
  {
    "slug": "balance-transfer-break-even-calculator",
    "initial": [
      [
        "Transfer fee",
        "$180.00"
      ],
      [
        "Balance at promotional deadline",
        "$180.00"
      ],
      [
        "Payment to clear during promotion",
        "$515.00"
      ]
    ],
    "changes": [
      {
        "label": "Equal monthly payment budget",
        "kind": "number",
        "value": "515"
      }
    ],
    "after": [
      [
        "Balance at promotional deadline",
        "$0.00"
      ],
      [
        "Transfer ending balance",
        "$0.00"
      ],
      [
        "Transfer horizon interest and fee",
        "$180.00"
      ]
    ],
    "blank": "Balance to transfer",
    "default": "6000"
  },
  {
    "slug": "mortgage-down-payment-vs-cash-calculator",
    "initial": [
      [
        "A liquid cash after closing",
        "$52,000.00"
      ],
      [
        "B liquid cash after closing",
        "$22,000.00"
      ],
      [
        "A horizon mortgage insurance",
        "$7,200.00"
      ]
    ],
    "changes": [
      {
        "label": "A annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "B annual note rate",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "A ending loan balance",
        "$225,000.00"
      ],
      [
        "B ending loan balance",
        "$200,000.00"
      ],
      [
        "B borrowing cost savings",
        "$7,200.00"
      ]
    ],
    "blank": "Available liquid cash before closing",
    "default": "90000"
  },
  {
    "slug": "15-vs-30-year-mortgage-calculator",
    "initial": [
      [
        "15-year required monthly payment",
        "$1,961.00"
      ],
      [
        "30-year required monthly payment",
        "$1,438.92"
      ]
    ],
    "changes": [
      {
        "label": "15-year annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "30-year annual note rate",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Payment comparison",
        "kind": "select",
        "value": "matched"
      }
    ],
    "after": [
      [
        "15-year required monthly payment",
        "$1,333.33"
      ],
      [
        "30-year required monthly payment",
        "$666.67"
      ],
      [
        "30-year modeled payoff",
        "180 months"
      ],
      [
        "30-year balance at selected month",
        "$160,000.00"
      ]
    ],
    "blank": "Mortgage principal",
    "default": "240000"
  },
  {
    "slug": "cd-early-withdrawal-break-even-calculator",
    "initial": [
      [
        "Switch minus keep maturity value",
        "$85.00"
      ],
      [
        "Keep maturity value",
        "$20,600.00"
      ],
      [
        "Switch maturity value",
        "$20,685.00"
      ],
      [
        "Break-even replacement APY",
        "4.5685 %"
      ]
    ],
    "changes": [
      {
        "label": "Replacement effective annual yield (APY)",
        "kind": "number",
        "value": "3"
      }
    ],
    "after": [
      [
        "Switch minus keep maturity value",
        "-$309.00"
      ],
      [
        "Switch maturity value",
        "$20,291.00"
      ]
    ],
    "blank": "Current CD balance including accrued interest",
    "default": "20000"
  },
  {
    "slug": "home-insurance-deductible-break-even",
    "initial": [
      [
        "Higher-deductible scenario savings",
        "$0.00"
      ],
      [
        "Annual premium savings",
        "$300.00"
      ],
      [
        "Claim-free years to recover full difference",
        "5 years"
      ]
    ],
    "changes": [
      {
        "label": "Identical covered events in comparison horizon",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Higher-deductible scenario savings",
        "$1,500.00"
      ],
      [
        "Higher-deductible total modeled cost",
        "$7,500.00"
      ]
    ],
    "blank": "Cash available for an unexpected deductible",
    "default": "3000"
  },
  {
    "slug": "job-offer-total-compensation-calculator",
    "initial": [
      [
        "A gross cash compensation",
        "$90,000.00"
      ],
      [
        "A modeled annual compensation less work costs",
        "$92,000.00"
      ],
      [
        "B modeled annual compensation less work costs",
        "$93,500.00"
      ],
      [
        "A work and commute hours",
        "2,205 h"
      ],
      [
        "B work and commute hours",
        "2,040 h"
      ]
    ],
    "changes": [
      {
        "label": "A annual base salary",
        "kind": "number",
        "value": "90000"
      }
    ],
    "after": [
      [
        "A modeled annual compensation less work costs",
        "$97,000.00"
      ],
      [
        "B minus A modeled annual value",
        "-$3,500.00"
      ]
    ],
    "blank": "A annual base salary",
    "default": "85000"
  },
  {
    "slug": "hdhp-vs-ppo-cost-calculator",
    "initial": [
      [
        "HDHP selected member cost",
        "$3,400.00"
      ],
      [
        "PPO selected member cost",
        "$1,600.00"
      ],
      [
        "HDHP selected gross annual cost",
        "$4,600.00"
      ],
      [
        "PPO selected gross annual cost",
        "$4,600.00"
      ],
      [
        "PPO minus HDHP selected net cost",
        "$750.00"
      ]
    ],
    "changes": [
      {
        "label": "Scenario annual covered in-network allowed charges",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "HDHP selected gross annual cost",
        "$1,200.00"
      ],
      [
        "PPO selected gross annual cost",
        "$3,000.00"
      ],
      [
        "PPO minus HDHP selected net cost",
        "$2,550.00"
      ]
    ],
    "blank": "Scenario annual covered in-network allowed charges",
    "default": "5000"
  },
  {
    "slug": "hsa-vs-fsa-comparison-calculator",
    "initial": [
      [
        "HSA modeled net economic cost",
        "$1,000.00"
      ],
      [
        "HSA modeled cash cost",
        "$1,500.00"
      ],
      [
        "HSA remaining restricted balance",
        "$500.00"
      ],
      [
        "FSA modeled net economic cost",
        "$1,375.00"
      ],
      [
        "FSA modeled forfeiture",
        "$0.00"
      ]
    ],
    "changes": [
      {
        "label": "FSA unused amount verified usable later under plan",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "FSA modeled forfeiture",
        "$500.00"
      ],
      [
        "FSA modeled net economic cost",
        "$1,875.00"
      ]
    ],
    "blank": "Same expected qualified medical spending",
    "default": "2000"
  },
  {
    "slug": "severance-runway-calculator",
    "initial": [
      [
        "Runway until cash floor",
        "7.3333 months"
      ],
      [
        "Starting cash after transition costs",
        "$23,000.00"
      ],
      [
        "Cash at planning horizon before funding",
        "-$9,000.00"
      ]
    ],
    "changes": [
      {
        "label": "Temporary income duration",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Runway until cash floor",
        "6 months"
      ],
      [
        "Cash at planning horizon before funding",
        "-$13,000.00"
      ]
    ],
    "blank": "Current liquid cash available",
    "default": "15000"
  },
  {
    "slug": "relocation-package-value-calculator",
    "initial": [
      [
        "Horizon relocation net value",
        "$3,300.00"
      ],
      [
        "Horizon net value if repayment triggered",
        "-$6,700.00"
      ],
      [
        "Net relocation payment",
        "$7,500.00"
      ],
      [
        "Months to recover initial shortfall",
        "3.75 months"
      ]
    ],
    "changes": [
      {
        "label": "Additional net employer tax gross-up, if verified",
        "kind": "number",
        "value": "2500"
      }
    ],
    "after": [
      [
        "Net relocation payment",
        "$10,000.00"
      ],
      [
        "Horizon relocation net value",
        "$5,800.00"
      ],
      [
        "Months to recover initial shortfall",
        "0 months"
      ]
    ],
    "blank": "Out-of-pocket moving and setup costs",
    "default": "9000"
  },
  {
    "slug": "parental-leave-runway-calculator",
    "initial": [
      [
        "Additional starting cash needed to retain floor",
        "$0.00"
      ],
      [
        "Ending cash after leave",
        "$4,900.00"
      ],
      [
        "Minimum cash during leave",
        "$4,900.00"
      ],
      [
        "Modeled lost take-home pay",
        "$8,400.00"
      ]
    ],
    "changes": [
      {
        "label": "Second leave phase duration",
        "kind": "number",
        "value": "10"
      }
    ],
    "after": [
      [
        "Ending cash after leave",
        "$2,500.00"
      ],
      [
        "Additional starting cash needed to retain floor",
        "$500.00"
      ]
    ],
    "blank": "Starting liquid cash available for leave",
    "default": "10000"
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
test('content9 F: transfer deadline and refinance cash fees',async({page})=>{
 let t=await open(page,'balance-transfer-break-even-calculator');await button(t,'Calculate results').click();await metric(t,'Balance at promotional deadline','$180.00');await metric(t,'Payment to clear during promotion','$515.00');await field(t,'Equal monthly payment budget').fill('515');await metric(t,'Balance at promotional deadline','$0.00');await metric(t,'Transfer horizon interest and fee','$180.00');
 t=await open(page,'mortgage-refinance-cost-calculator');await field(t,'Existing annual note rate').fill('0');await field(t,'New annual note rate').fill('0');await metric(t,'Refinance borrowing cost savings','-$5,000.00');await metric(t,'Refinance balance at horizon','$151,500.00');await field(t,'Nonrecoverable fees financed in new loan').fill('0');await metric(t,'Refinance balance at horizon','$150,000.00');
});
test('content9 F: equal budget reserve and debt scenarios',async({page})=>{
 const t=await open(page,'emergency-fund-vs-debt-payoff');await field(t,'Annual debt interest rate').fill('0');await metric(t,'Payoff net-position advantage','$0.00');await metric(t,'Keep-cash ending liquid cash','$18,600.00');await metric(t,'Payoff ending liquid cash','$14,600.00');await field(t,'Cash reserve floor').fill('20000');await metric(t,'Immediate payoff above reserve','$0.00');await metric(t,'Initial reserve shortfall','$5,000.00');await field(t,'Monthly amount directed to debt while outstanding').fill('900');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toContainText('shared monthly budget');
});
test('content9 F: water heater mode switching and hidden invalid inputs',async({page})=>{
 const t=await open(page,'gas-vs-electric-water-heater-cost');await field(t,'Effective gas delivered/input energy ratio').fill('0');await expect(ready(t)).toHaveCount(0);await field(t,'Calculation method').selectOption('meter');await expect(field(t,'Effective gas delivered/input energy ratio')).toHaveCount(0);await metric(t,'Annual gas cost','$644.00');await field(t,'Annual gas account cost avoided only if service ends').fill('150');await metric(t,'Annual gas cost','$794.00');await field(t,'Calculation method').selectOption('heat');await expect(ready(t)).toHaveCount(0);
});
test('content9 F: health plan spending cap and FSA forfeiture',async({page})=>{
 let t=await open(page,'hdhp-vs-ppo-cost-calculator');await field(t,'Scenario annual covered in-network allowed charges').fill('30000');await metric(t,'HDHP selected member cost','$6,000.00');await metric(t,'PPO selected member cost','$4,000.00');await expect(t.getByRole('row',{name:/^Selected charges/})).toBeVisible();
 t=await open(page,'hsa-vs-fsa-comparison-calculator');await field(t,'FSA unused amount verified usable later under plan').fill('0');await metric(t,'FSA modeled forfeiture','$500.00');await metric(t,'FSA modeled net economic cost','$1,875.00');await field(t,'HSA employee contribution').fill('4000');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toContainText('verified limits');
});
test('content9 F: leave liquidity, private input, small viewport and print cleanup',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??''}));await page.setViewportSize({width:320,height:800});const t=await open(page,'parental-leave-runway-calculator');await field(t,'Starting liquid cash available for leave').fill('928371');await metric(t,'Ending cash after leave','$923,271.00');expect(JSON.stringify(requests)).not.toContain('928371');expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}))).not.toContain('928371');expect(page.url()).not.toContain('928371');await field(t,'Starting liquid cash available for leave').fill('10000');await field(t,'First phase weekly net leave pay').fill('0');await field(t,'Second phase weekly net leave pay').fill('1500');await field(t,'First leave phase duration').fill('10');await metric(t,'Minimum cash during leave','$2,500.00');await metric(t,'Additional starting cash needed to retain floor','$500.00');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText('Minimum cash during leave: $2,500.00');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
});
test('content9 F: benefits task and noninteractive SSR',async({page,browser,baseURL})=>{
 await page.goto('/tools');const tasks=page.getByLabel('Filter by task',{exact:true});await expect(tasks).toBeEnabled();await tasks.selectOption('compare-health-benefit-costs');await expect(page.locator('a[data-nm-directory-entry="tools-en"][href="/guides/hdhp-vs-ppo-cost-calculator#nm-hdhp-vs-ppo-cost-calculator"]')).toBeVisible();const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto('/guides/hdhp-vs-ppo-cost-calculator');await expect(p.getByRole('button',{name:'Calculate results',exact:true})).toBeDisabled();await expect(p.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com/guides/hdhp-vs-ppo-cost-calculator');}finally{await ctx.close();}
});
