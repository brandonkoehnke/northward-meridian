import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "binary-hex-ieee754-inspector",
    "initial": [
      [
        "IEEE-754 value",
        "1"
      ],
      [
        "Unsigned integer",
        "1065353216"
      ]
    ],
    "changes": [
      {
        "label": "Input value",
        "kind": "text",
        "value": "BF 80 00 00"
      }
    ],
    "after": [
      [
        "IEEE-754 value",
        "-1"
      ],
      [
        "Signed integer",
        "-1082130432"
      ]
    ],
    "blank": "Input value",
    "default": "3F 80 00 00"
  },
  {
    "slug": "engineering-notation-prefix-parser",
    "initial": [
      [
        "Normalized base value",
        "4,700 Ω"
      ],
      [
        "Decimal multiplier exponent",
        "3"
      ]
    ],
    "changes": [
      {
        "label": "Value or marking",
        "kind": "text",
        "value": "R47"
      }
    ],
    "after": [
      [
        "Normalized base value",
        "0.47 Ω"
      ],
      [
        "Decimal multiplier exponent",
        "0"
      ]
    ],
    "blank": "Value or marking",
    "default": "4k7"
  },
  {
    "slug": "adc-resolution-range-calculator",
    "initial": [
      [
        "Ideal LSB",
        "2.4414 mV"
      ],
      [
        "Code count",
        "4,096"
      ]
    ],
    "changes": [
      {
        "label": "Nominal resolution",
        "kind": "number",
        "value": "16"
      }
    ],
    "after": [
      [
        "Code count",
        "65,536"
      ],
      [
        "Ideal LSB",
        "0.1526 mV"
      ]
    ],
    "blank": "Input range high",
    "default": "10"
  },
  {
    "slug": "digital-logic-level-compatibility-checker",
    "initial": [
      [
        "High noise margin",
        "0.9 V"
      ],
      [
        "Low noise margin",
        "0.4 V"
      ]
    ],
    "changes": [
      {
        "label": "Receiver VIH minimum",
        "kind": "number",
        "value": "3"
      }
    ],
    "after": [
      [
        "Screening result",
        "Static logic margin fails"
      ],
      [
        "High noise margin",
        "-0.1 V"
      ]
    ],
    "blank": "Driver VOH minimum",
    "default": "2.9"
  },
  {
    "slug": "voltage-divider-loading-calculator",
    "initial": [
      [
        "Loaded output",
        "1.6667 V"
      ],
      [
        "Unloaded output",
        "2.5 V"
      ]
    ],
    "changes": [
      {
        "label": "Load connection",
        "kind": "select",
        "value": "open"
      }
    ],
    "after": [
      [
        "Loaded output",
        "2.5 V"
      ],
      [
        "Loading reduction",
        "0 V"
      ]
    ],
    "blank": "Upper resistor",
    "default": "10"
  },
  {
    "slug": "oscilloscope-probe-loading-checker",
    "initial": [
      [
        "DC amplitude retained",
        "99.9001 %"
      ],
      [
        "Time constant",
        "149.8501 ns"
      ]
    ],
    "changes": [
      {
        "label": "Source resistance",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "DC amplitude retained",
        "100 %"
      ],
      [
        "Amplitude retained at signal frequency",
        "100 %"
      ],
      [
        "Loading pole",
        "No finite RC pole"
      ]
    ],
    "blank": "Probe input resistance",
    "default": "10"
  },
  {
    "slug": "spi-transfer-time-calculator",
    "initial": [
      [
        "Clocked time per transaction",
        "18 µs"
      ],
      [
        "Total transfer duration",
        "2.295 ms"
      ]
    ],
    "changes": [
      {
        "label": "Idle gap between transactions",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Total transfer duration",
        "1.8 ms"
      ],
      [
        "Clock utilization",
        "100 %"
      ]
    ],
    "blank": "SPI clock",
    "default": "8"
  },
  {
    "slug": "rc-time-constant-settling-calculator",
    "initial": [
      [
        "Time constant",
        "1 ms"
      ],
      [
        "Cutoff frequency",
        "159.1549 Hz"
      ]
    ],
    "changes": [
      {
        "label": "Resistance",
        "kind": "number",
        "value": "20"
      }
    ],
    "after": [
      [
        "Time constant",
        "2 ms"
      ],
      [
        "Cutoff frequency",
        "79.5775 Hz"
      ]
    ],
    "blank": "Resistance",
    "default": "10"
  },
  {
    "slug": "capacitor-code-value-decoder",
    "initial": [
      [
        "Capacitance",
        "100,000 pF"
      ],
      [
        "Equivalent nanofarads",
        "100 nF"
      ]
    ],
    "changes": [
      {
        "label": "Capacitor marking",
        "kind": "text",
        "value": "472J"
      }
    ],
    "after": [
      [
        "Capacitance",
        "4,700 pF"
      ],
      [
        "Marked tolerance",
        "5 %"
      ]
    ],
    "blank": "Capacitor marking",
    "default": "104K"
  },
  {
    "slug": "smd-resistor-marking-decoder",
    "initial": [
      [
        "Nominal resistance",
        "4,700 Ω"
      ]
    ],
    "changes": [
      {
        "label": "Resistor marking",
        "kind": "text",
        "value": "4R7"
      }
    ],
    "after": [
      [
        "Nominal resistance",
        "4.7 Ω"
      ]
    ],
    "blank": "Resistor marking",
    "default": "472"
  },
  {
    "slug": "inductor-reactance-marking-calculator",
    "initial": [
      [
        "Inductance",
        "10 µH"
      ],
      [
        "Ideal inductive reactance",
        "6.2832 Ω"
      ]
    ],
    "changes": [
      {
        "label": "Inductance or code",
        "kind": "text",
        "value": "101"
      }
    ],
    "after": [
      [
        "Inductance",
        "100 µH"
      ],
      [
        "Ideal inductive reactance",
        "62.8319 Ω"
      ]
    ],
    "blank": "Inductance or code",
    "default": "100"
  },
  {
    "slug": "resistor-color-code-tolerance-visualizer",
    "initial": [
      [
        "Nominal resistance",
        "1,000 Ω"
      ],
      [
        "Minimum nominal resistance",
        "950 Ω"
      ]
    ],
    "changes": [
      {
        "label": "Color names in order",
        "kind": "text",
        "value": "red red brown gold"
      }
    ],
    "after": [
      [
        "Nominal resistance",
        "220 Ω"
      ],
      [
        "Maximum nominal resistance",
        "231 Ω"
      ]
    ],
    "blank": "Color names in order",
    "default": "brown black red gold"
  },
  {
    "slug": "sampling-aliasing-demonstrator",
    "initial": [
      [
        "Alias frequency",
        "300 Hz"
      ],
      [
        "Nyquist frequency",
        "500 Hz"
      ]
    ],
    "changes": [
      {
        "label": "Input sine frequency",
        "kind": "number",
        "value": "200"
      }
    ],
    "after": [
      [
        "Alias frequency",
        "200 Hz"
      ],
      [
        "Sampling relation",
        "Below Nyquist"
      ]
    ],
    "blank": "Sample rate",
    "default": "1000"
  },
  {
    "slug": "pt100-pt1000-rtd-temperature-calculator",
    "initial": [
      [
        "Nominal element resistance",
        "138.5055 Ω"
      ],
      [
        "Reference temperature",
        "100 °C"
      ]
    ],
    "changes": [
      {
        "label": "Total series lead resistance",
        "kind": "number",
        "value": "2"
      }
    ],
    "after": [
      [
        "Modeled two-wire resistance",
        "140.5055 Ω"
      ]
    ],
    "blank": "Temperature or measured resistance",
    "default": "100"
  },
  {
    "slug": "thermocouple-mv-temperature-calculator",
    "initial": [
      [
        "Hot-junction reference temperature",
        "100 °C"
      ],
      [
        "Measured thermocouple voltage",
        "4.0962 mV"
      ]
    ],
    "changes": [
      {
        "label": "Thermocouple type",
        "kind": "select",
        "value": "J"
      }
    ],
    "after": [
      [
        "Hot-junction reference temperature",
        "100 °C"
      ],
      [
        "Measured thermocouple voltage",
        "5.2689 mV"
      ]
    ],
    "blank": "Hot temperature or measured mV",
    "default": "100"
  },
  {
    "slug": "current-loop-compliance-voltage-calculator",
    "initial": [
      [
        "Voltage headroom",
        "5 V"
      ],
      [
        "Total required voltage",
        "19 V"
      ]
    ],
    "changes": [
      {
        "label": "Minimum available supply voltage",
        "kind": "number",
        "value": "18"
      }
    ],
    "after": [
      [
        "Voltage headroom",
        "-1 V"
      ],
      [
        "Entered budget status",
        "Insufficient voltage headroom"
      ]
    ],
    "blank": "Minimum available supply voltage",
    "default": "24"
  },
  {
    "slug": "modbus-register-float-decoder",
    "initial": [
      [
        "IEEE-754 value",
        "1"
      ],
      [
        "Register sequence",
        "3F80 0000"
      ]
    ],
    "changes": [
      {
        "label": "Registers or decimal value",
        "kind": "text",
        "value": "4000 0000"
      }
    ],
    "after": [
      [
        "IEEE-754 value",
        "2"
      ],
      [
        "Unsigned integer",
        "1073741824"
      ]
    ],
    "blank": "Registers or decimal value",
    "default": "3F80 0000"
  },
  {
    "slug": "analog-signal-scaling-calculator",
    "initial": [
      [
        "Engineering value",
        "50 bar"
      ],
      [
        "Ideal raw count",
        "13,824"
      ]
    ],
    "changes": [
      {
        "label": "Value to convert",
        "kind": "number",
        "value": "8"
      }
    ],
    "after": [
      [
        "Engineering value",
        "25 bar"
      ],
      [
        "Ideal raw count",
        "6,912"
      ]
    ],
    "blank": "Value to convert",
    "default": "12"
  },
  {
    "slug": "encoder-ppr-cpr-resolution-calculator",
    "initial": [
      [
        "Decoded counts per encoder revolution",
        "4,096"
      ],
      [
        "Counts per output revolution",
        "8,192"
      ]
    ],
    "changes": [
      {
        "label": "Encoder revolutions per output revolution",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Counts per output revolution",
        "4,096"
      ],
      [
        "Nominal linear increment",
        "0.0488 mm"
      ]
    ],
    "blank": "Specified encoder number",
    "default": "1024"
  },
  {
    "slug": "daq-sample-rate-storage-calculator",
    "initial": [
      [
        "Total byte rate",
        "240,000 B/s"
      ],
      [
        "Recording storage",
        "0.864 GB"
      ]
    ],
    "changes": [
      {
        "label": "Number of channels",
        "kind": "number",
        "value": "16"
      }
    ],
    "after": [
      [
        "Total byte rate",
        "400,000 B/s"
      ],
      [
        "Recording storage",
        "1.44 GB"
      ]
    ],
    "blank": "Sample rate per channel",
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
test('content9 C: register reversal and bidirectional encoding',async({page})=>{
 const t=await open(page,'modbus-register-float-decoder');await button(t,'Calculate results').click();await metric(t,'IEEE-754 value','1');await expect(t.getByRole('row',{name:/^Normal Normal /})).toBeVisible();
 await field(t,'Register order').selectOption('reverse');await field(t,'Registers or decimal value').fill('0000 3F80');await metric(t,'IEEE-754 value','1');await field(t,'Conversion direction and type').selectOption('float');await field(t,'Registers or decimal value').fill('-1');await metric(t,'Register sequence','0000 BF80');
});
test('content9 C: RC response and sampled waveform have text equivalents',async({page})=>{
 let t=await open(page,'rc-time-constant-settling-calculator');await button(t,'Calculate results').click();await expect(t.getByRole('img',{name:/Ideal step response/})).toBeVisible();await expect(t.getByRole('row',{name:'1 3.1606'})).toBeVisible();
 t=await open(page,'sampling-aliasing-demonstrator');await button(t,'Calculate results').click();await expect(t.getByRole('img',{name:/Sine input/})).toBeVisible();await expect(t.getByRole('row',{name:'0 0 0.5'})).toBeVisible();await metric(t,'Alias frequency','300 Hz');
});
test('content9 C: color names and reverse encoding remain accessible',async({page})=>{
 const t=await open(page,'resistor-color-code-tolerance-visualizer');await button(t,'Calculate results').click();await expect(t.getByText('Resistor bands in reading order',{exact:true})).toBeVisible();await metric(t,'Bands in reading order','brown black red gold');await field(t,'Conversion direction').selectOption('encode');await field(t,'Resistance to encode').fill('4700');await metric(t,'Bands in reading order','yellow violet red gold');
});
test('content9 C: exact wide integers, keyboard, local input and print cleanup',async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));const requests=[];page.on('request',r=>requests.push({url:r.url(),body:r.postData()??''}));const t=await open(page,'binary-hex-ieee754-inspector');const run=button(t,'Calculate results');await expect(run).toBeEnabled();await run.focus();await expect(run).toBeFocused();await page.keyboard.press('Enter');await metric(t,'IEEE-754 value','1');await field(t,'Bit width').selectOption('64');await field(t,'Input value').fill('FF FF FF FF FF FF FF FF');await metric(t,'Unsigned integer','18446744073709551615');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText('18446744073709551615');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain('18446744073709551615');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain('18446744073709551615');
});
test('content9 C: instrumentation lens and noninteractive SSR',async({page,browser,baseURL})=>{
 await page.goto('/tools');const tasks=page.getByLabel('Filter by task',{exact:true});await expect(tasks).toBeEnabled();await tasks.selectOption('instrumentation-measurement');await expect(page.locator('a[data-nm-directory-entry="tools-en"][href="/guides/analog-signal-scaling-calculator#nm-analog-signal-scaling-calculator"]')).toBeVisible();
 const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto('/guides/analog-signal-scaling-calculator');await expect(p.getByRole('button',{name:'Calculate results',exact:true})).toBeDisabled();await expect(p.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com/guides/analog-signal-scaling-calculator');}finally{await ctx.close();}
});
