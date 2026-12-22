import {test,expect} from "@playwright/test";
import {capturePopulated} from "../support/populated.mjs";
test.describe.configure({mode:"parallel"});
const scenarios=[
  {
    "slug": "raid-zfs-usable-capacity-calculator",
    "initial": [
      [
        "Installed raw capacity",
        "32 TB"
      ],
      [
        "Active raw capacity",
        "32 TB"
      ]
    ],
    "changes": [
      {
        "label": "Physical disks",
        "kind": "number",
        "value": "9"
      },
      {
        "label": "Reserved spare disks",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Installed raw capacity",
        "36 TB"
      ],
      [
        "Reserved spare capacity",
        "4 TB"
      ]
    ],
    "blank": "Physical disks",
    "default": "8"
  },
  {
    "slug": "backup-retention-storage-planner",
    "initial": [
      [
        "Peak before chain cleanup",
        "2,080 GB"
      ],
      [
        "Peak after cleanup",
        "2,040 GB"
      ],
      [
        "Storage on final day",
        "1,040 GB"
      ]
    ],
    "changes": [
      {
        "label": "Simulation length",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Storage on final day",
        "800 GB"
      ],
      [
        "Restore points on final day",
        "1"
      ]
    ],
    "blank": "Full dataset size",
    "default": "1000"
  },
  {
    "slug": "backup-restore-time-cost-calculator",
    "initial": [
      [
        "Local transfer time",
        "2.7778 h"
      ],
      [
        "Cloud transfer time",
        "22.2222 h"
      ],
      [
        "Cloud estimated charges",
        "$65.00"
      ]
    ],
    "changes": [
      {
        "label": "Data to restore",
        "kind": "number",
        "value": "360"
      },
      {
        "label": "Local sustained read/write rate",
        "kind": "number",
        "value": "100"
      },
      {
        "label": "Cloud sustained payload rate",
        "kind": "number",
        "value": "80"
      },
      {
        "label": "Transfer window per day",
        "kind": "number",
        "value": "2"
      },
      {
        "label": "Cloud archive staging delay",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Local transfer time",
        "1 h"
      ],
      [
        "Cloud transfer time",
        "10 h"
      ],
      [
        "Cloud daily windows",
        "5"
      ]
    ],
    "blank": "Data to restore",
    "default": "1000"
  },
  {
    "slug": "ssd-endurance-tbw-dwpd-calculator",
    "initial": [
      [
        "Rated daily write budget",
        "328.7671 GB/day"
      ],
      [
        "Remaining rated write allowance",
        "500 TB"
      ]
    ],
    "changes": [
      {
        "label": "SSD user capacity",
        "kind": "number",
        "value": "1"
      },
      {
        "label": "Rated total terabytes written",
        "kind": "number",
        "value": "365"
      },
      {
        "label": "Rating period",
        "kind": "number",
        "value": "1"
      },
      {
        "label": "Host writes already recorded",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Measured host writes per day",
        "kind": "number",
        "value": "1000"
      }
    ],
    "after": [
      [
        "Rated drive writes per day",
        "1 DWPD"
      ],
      [
        "Rated daily write budget",
        "1,000 GB/day"
      ]
    ],
    "blank": "SSD user capacity",
    "default": "2"
  },
  {
    "slug": "router-vs-internet-plan-upgrade",
    "initial": [
      [
        "First troubleshooting priority",
        "Investigate Wi-Fi path first"
      ],
      [
        "Additional plan cost over horizon",
        "$480.00"
      ]
    ],
    "changes": [
      {
        "label": "Measured wired internet rate",
        "kind": "number",
        "value": "50"
      }
    ],
    "after": [
      [
        "First troubleshooting priority",
        "Investigate wired/service path first"
      ]
    ],
    "blank": "Current advertised download rate",
    "default": "300"
  },
  {
    "slug": "display-bandwidth-monitor-scaling-calculator",
    "initial": [
      [
        "Modeled combined timing payload",
        "16.4229 Gbps"
      ],
      [
        "Entered transport margin",
        "3.5771 Gbps"
      ]
    ],
    "changes": [
      {
        "label": "Entered effective shared link budget",
        "kind": "number",
        "value": "1"
      }
    ],
    "after": [
      [
        "Entered transport margin",
        "-15.4229 Gbps"
      ]
    ],
    "blank": "Screen A width",
    "default": "1920"
  },
  {
    "slug": "text-json-csv-byte-size-inspector",
    "initial": [
      [
        "UTF-8 bytes",
        "21 B"
      ],
      [
        "Logical CSV records",
        "3"
      ],
      [
        "Projected UTF-8 bytes",
        "6,009 B"
      ]
    ],
    "changes": [
      {
        "label": "Inspection mode",
        "kind": "select",
        "value": "text"
      },
      {
        "label": "Paste sample text",
        "kind": "textarea",
        "value": "é\n😀"
      }
    ],
    "after": [
      [
        "UTF-8 bytes",
        "7 B"
      ],
      [
        "Unicode code points",
        "3"
      ],
      [
        "CRLF-normalized bytes",
        "8 B"
      ]
    ],
    "blank": "Projected CSV data records",
    "default": "1000"
  },
  {
    "slug": "internet-data-cap-planner",
    "initial": [
      [
        "Estimated billing-period usage",
        "850 GB"
      ],
      [
        "Allowance remaining",
        "150 GB"
      ]
    ],
    "changes": [
      {
        "label": "Included data allowance",
        "kind": "number",
        "value": "800"
      }
    ],
    "after": [
      [
        "Estimated overage increments",
        "1"
      ],
      [
        "Estimated extra charges",
        "$10.00"
      ]
    ],
    "blank": "Billing period length",
    "default": "30"
  },
  {
    "slug": "api-pagination-call-time-calculator",
    "initial": [
      [
        "Estimated page requests",
        "100"
      ],
      [
        "Concurrent time without pacing",
        "6.25 s"
      ],
      [
        "Planning duration (slower bound)",
        "100 s"
      ]
    ],
    "changes": [
      {
        "label": "Records to retrieve",
        "kind": "number",
        "value": "101"
      },
      {
        "label": "Sustained request allowance",
        "kind": "number",
        "value": "600"
      }
    ],
    "after": [
      [
        "Estimated page requests",
        "2"
      ],
      [
        "Planning duration (slower bound)",
        "0.25 s"
      ]
    ],
    "blank": "Records to retrieve",
    "default": "10000"
  },
  {
    "slug": "ipv4-subnet-vlsm-planner",
    "initial": [
      [
        "Network prefix",
        "192.0.2.0/24"
      ],
      [
        "Host/address count",
        "254"
      ],
      [
        "Unallocated parent addresses",
        "32"
      ]
    ],
    "changes": [
      {
        "label": "IPv4 address",
        "kind": "text",
        "value": "192.0.2.3"
      },
      {
        "label": "Parent prefix length",
        "kind": "number",
        "value": "31"
      },
      {
        "label": "LAN host requests (comma-separated)",
        "kind": "text",
        "value": ""
      }
    ],
    "after": [
      [
        "Network prefix",
        "192.0.2.2/31"
      ],
      [
        "Broadcast address",
        "Not applicable"
      ],
      [
        "Host/address count",
        "2"
      ]
    ],
    "blank": "Parent prefix length",
    "default": "24"
  },
  {
    "slug": "ipv6-prefix-subnet-planner",
    "initial": [
      [
        "Parent network",
        "2001:db8:abcd:1200::/56"
      ],
      [
        "Exact child prefix count",
        "256"
      ],
      [
        "Selected child network",
        "2001:db8:abcd:1203::/64"
      ]
    ],
    "changes": [
      {
        "label": "IPv6 address",
        "kind": "text",
        "value": "::"
      },
      {
        "label": "Parent prefix length",
        "kind": "number",
        "value": "0"
      },
      {
        "label": "Child prefix length",
        "kind": "number",
        "value": "128"
      },
      {
        "label": "Child subnet index (zero-based)",
        "kind": "text",
        "value": "340282366920938463463374607431768211455"
      }
    ],
    "after": [
      [
        "Exact parent address count",
        "340282366920938463463374607431768211456"
      ],
      [
        "Selected child network",
        "ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff/128"
      ]
    ],
    "blank": "Parent prefix length",
    "default": "56"
  },
  {
    "slug": "local-llm-vram-context-calculator",
    "initial": [
      [
        "Estimated weight storage",
        "4.0978 GiB"
      ],
      [
        "Estimated KV cache",
        "1 GiB"
      ],
      [
        "Total with runtime reserve",
        "7.0978 GiB"
      ]
    ],
    "changes": [
      {
        "label": "Concurrent retained sequences",
        "kind": "number",
        "value": "4"
      }
    ],
    "after": [
      [
        "Estimated KV cache",
        "4 GiB"
      ],
      [
        "Total with runtime reserve",
        "10.0978 GiB"
      ]
    ],
    "blank": "Model parameters",
    "default": "8"
  },
  {
    "slug": "embedding-vector-storage-calculator",
    "initial": [
      [
        "Raw vectors (one copy)",
        "6.144 GB"
      ],
      [
        "Plan A total",
        "16.3744 GB"
      ],
      [
        "Plan B total",
        "8.3872 GB"
      ]
    ],
    "changes": [
      {
        "label": "Stored vectors",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Plan A total",
        "0 GB"
      ],
      [
        "Plan B total",
        "0 GB"
      ]
    ],
    "blank": "Stored vectors",
    "default": "1000000"
  },
  {
    "slug": "inference-throughput-capacity-calculator",
    "initial": [
      [
        "Serial-equivalent worker time",
        "2.5 s/request"
      ],
      [
        "Modeled worker-hours needed",
        "6.9444 h/day"
      ],
      [
        "Modeled requests per day",
        "48,384"
      ]
    ],
    "changes": [
      {
        "label": "Target requests per day",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Modeled worker-hours needed",
        "0 h/day"
      ],
      [
        "Equivalent workers needed",
        "0"
      ]
    ],
    "blank": "Mean prompt tokens",
    "default": "1000"
  },
  {
    "slug": "dns-ttl-cache-expiry-calculator",
    "initial": [
      [
        "Current cache remaining now",
        "2,700 s"
      ],
      [
        "Conservative old-answer exposure after change",
        "1,800 s"
      ]
    ],
    "changes": [
      {
        "label": "Delay from now until record change",
        "kind": "number",
        "value": "3600"
      }
    ],
    "after": [
      [
        "Conservative old-answer exposure after change",
        "300 s"
      ],
      [
        "Additional staging to exhaust original TTL",
        "0 s"
      ]
    ],
    "blank": "Original TTL",
    "default": "3600"
  },
  {
    "slug": "pcie-lane-bandwidth-calculator",
    "initial": [
      [
        "Expected encoding-adjusted bandwidth",
        "7.8769 GB/s"
      ],
      [
        "Negotiated encoding-adjusted bandwidth",
        "3.9385 GB/s"
      ],
      [
        "Negotiated vs. expected",
        "50 %"
      ]
    ],
    "changes": [
      {
        "label": "Negotiated PCIe generation",
        "kind": "select",
        "value": "1"
      },
      {
        "label": "Negotiated lane width",
        "kind": "select",
        "value": "1"
      }
    ],
    "after": [
      [
        "Negotiated encoding-adjusted bandwidth",
        "0.25 GB/s"
      ],
      [
        "Estimated useful one-way bandwidth",
        "0.2 GB/s"
      ]
    ],
    "blank": "Additional useful-payload allowance",
    "default": "80"
  },
  {
    "slug": "wifi-link-rate-transfer-time-calculator",
    "initial": [
      [
        "Modeled limiting payload rate",
        "520.02 Mbps"
      ],
      [
        "Modeled transfer time",
        "6.41 min"
      ]
    ],
    "changes": [
      {
        "label": "Other link cap (0 = not applied)",
        "kind": "number",
        "value": "100"
      }
    ],
    "after": [
      [
        "Limiting component",
        "Other link"
      ],
      [
        "Modeled transfer time",
        "33.3333 min"
      ]
    ],
    "blank": "Negotiated Wi-Fi link rate",
    "default": "866.7"
  },
  {
    "slug": "video-recording-storage-bitrate-calculator",
    "initial": [
      [
        "Daily storage estimate",
        "193.1213 GB"
      ],
      [
        "Retention storage estimate",
        "5,793.6384 GB"
      ]
    ],
    "changes": [
      {
        "label": "Recording per stream per day",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Daily storage estimate",
        "0 GB"
      ],
      [
        "Days supported by available storage",
        "No data generated"
      ]
    ],
    "blank": "Mean video bitrate per stream",
    "default": "8"
  },
  {
    "slug": "audio-pcm-storage-calculator",
    "initial": [
      [
        "Stored PCM bitrate",
        "2,304 kbps"
      ],
      [
        "Payload per file",
        "1,036.8 MB"
      ]
    ],
    "changes": [
      {
        "label": "Stored bits per sample",
        "kind": "select",
        "value": "32"
      }
    ],
    "after": [
      [
        "Stored PCM bitrate",
        "3,072 kbps"
      ],
      [
        "Payload per file",
        "1,382.4 MB"
      ]
    ],
    "blank": "Sample rate",
    "default": "48000"
  },
  {
    "slug": "cloud-storage-cost-per-tb-year",
    "initial": [
      [
        "Plan A total cost",
        "$174.00"
      ],
      [
        "Plan A cost per occupied TB-year",
        "$116.00"
      ]
    ],
    "changes": [
      {
        "label": "Plan A average occupancy",
        "kind": "number",
        "value": "0"
      }
    ],
    "after": [
      [
        "Plan A cost per occupied TB-year",
        "No occupied capacity"
      ]
    ],
    "blank": "Comparison horizon",
    "default": "12"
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
test('content9 B: nominal RAID layout and retention pagination',async({page})=>{
 let t=await open(page,'raid-zfs-usable-capacity-calculator');await button(t,'Calculate results').click();const row=t.getByRole('row',{name:/^RAIDZ2/});await expect(row.getByRole('cell').nth(2)).toHaveText('16 TB');await expect(row.getByRole('cell').nth(4)).toHaveText('14.4 TB');
 t=await open(page,'backup-retention-storage-planner');await button(t,'Calculate results').click();await expect(t.getByRole('row',{name:/^14 Increment/}).getByRole('cell').last()).toHaveText('1,040 GB');await button(t,'Next rows').click();await expect(t.getByRole('row',{name:/^15 Full/})).toBeVisible();await expect(button(t,'Next rows')).toBeDisabled();
});
test('content9 B: local text inspection, privacy and clipboard summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));
 const t=await open(page,'text-json-csv-byte-size-inspector');await field(t,'Inspection mode').selectOption('text');await field(t,'Paste sample text').fill('NM_PRIVATE_SAMPLE_918273');await metric(t,'UTF-8 bytes','24 B');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__c9bCopied=text;}}}));await button(t,'Copy summary').click();await expect.poll(()=>page.evaluate(()=>window.__c9bCopied)).toContain('UTF-8 bytes: 24 B');expect(await page.evaluate(()=>window.__c9bCopied)).not.toContain('NM_PRIVATE_SAMPLE_918273');
 const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain('NM_PRIVATE_SAMPLE_918273');expect(JSON.stringify(requests)).not.toContain('NM_PRIVATE_SAMPLE_918273');expect(page.url()).not.toContain('918273');expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);
 await page.reload();await expect(field(t,'Paste sample text')).toHaveValue('id,value\n1,cat\n2,dog\n');await expect(ready(t)).toHaveCount(0);
});
test('content9 B: narrow viewport, accessible controls, and mock print cleanup',async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,'ipv6-prefix-subnet-planner');const run=button(t,'Calculate results');await expect(run).toBeEnabled();await run.focus();await expect(run).toBeFocused();await page.keyboard.press('Enter');await expect(ready(t)).toHaveCount(1);await metric(t,'Addresses per child','18446744073709551616');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const d=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));if(d.scroll>d.client+1){
  console.log('OVERFLOW DIAGNOSTIC',JSON.stringify(
    await page.evaluate(()=>{
      const vw=document.documentElement.clientWidth;
      function contained(el){
        for(let p=el.parentElement;p;p=p.parentElement){
          if(p===document.body||p===document.documentElement)break;
          const s=getComputedStyle(p);
          if(['auto','scroll','hidden','clip'].includes(s.overflowX))
            return true;
        }
        return false;
      }
      return {
        viewport:vw,
        documentWidth:document.documentElement.scrollWidth,
        bodyWidth:document.body.scrollWidth,
        elements:[...document.querySelectorAll('body *')]
          .filter(el=>!contained(el))
          .map(el=>{
            const r=el.getBoundingClientRect();
            const s=getComputedStyle(el);
            return {
              tag:el.tagName,
              className:String(el.className),
              text:el.textContent?.trim().slice(0,120),
              left:r.left,
              right:r.right,
              width:r.width,
              clientWidth:el.clientWidth,
              scrollWidth:el.scrollWidth,
              minWidth:s.minWidth,
              whiteSpace:s.whiteSpace,
              overflowWrap:s.overflowWrap,
              overflowX:s.overflowX,
              font:s.fontFamily
            };
          })
          .filter(e=>e.width>0&&(e.right>vw+1||
            e.scrollWidth>e.clientWidth+1))
          .slice(0,60)
      };
    }),null,2));
}
expect(d.scroll).toBeLessThanOrEqual(d.client+1);}
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toHaveCount(1);await expect(page.locator('[data-nm-print-active]')).toContainText('18446744073709551616');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
});
test('content9 B: new task lenses and no-JS controls',async({page,browser,baseURL})=>{
 await page.goto('/tools');const entry=page.locator('a[data-nm-directory-entry="tools-en"][href="/guides/local-llm-vram-context-calculator#nm-local-llm-vram-context-calculator"]');const tasks=page.getByLabel('Filter by task',{exact:true});await expect(tasks).toBeEnabled();await tasks.selectOption('ai-capacity');await expect(entry).toBeVisible();
 const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await ctx.newPage();await p.goto('/guides/local-llm-vram-context-calculator');await expect(p.getByRole('spinbutton',{name:'Model parameters',exact:true})).toBeDisabled();await expect(p.getByRole('button',{name:'Calculate results',exact:true})).toBeDisabled();await expect(p.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.northwardmeridian.com/guides/local-llm-vram-context-calculator');}finally{await ctx.close();}
});
