# CONTENT-9 — Checkpoint G: consumer decisions and Spanish expansion

## Status and recovery point

Development candidate, December 21, 2026. Owner confirmed clean `content/content-9` at `33473aa51857ef22cf576665c77cb9f84e646493`, tree `56095a2452957e60359ee7f91f3b24613947706c`; production/main remains `18626ab`. The supplied archive was reconstructed to all 1,052 exact Git entries. CONTENT-9F is committed and manually accepted. No remote write or release is authorized. Install only on the verified clean parent. The final batch completes the intended 120 additions; CONTENT-9H remains the integrated release checkpoint.

| Inventory | Production baseline | G candidate |
|---|---:|---:|
| Guides | 152 | 272 |
| Tools | 151 | 271 |
| English guides/tools | 142 / 141 | 250 / 249 |
| Spanish guides/tools | 10 / 10 | 22 / 22 |
| CONTENT-9 additions | 0 | 120 |

## Final 20 products

| ID | Route | Title |
|---|---|---|
| C9-101 | `/guides/rental-car-prepaid-fuel-comparison` | Rental Car Prepaid Fuel vs. Refilling Calculator |
| C9-102 | `/guides/airport-parking-vs-rideshare-cost` | Airport Parking vs. Rideshare Cost Calculator |
| C9-103 | `/guides/concentrated-product-dilution-cost` | Concentrated Product Dilution Cost Calculator |
| C9-104 | `/guides/bulk-buying-spoilage-break-even` | Bulk Buying vs. Spoilage Break-Even Calculator |
| C9-105 | `/guides/printer-subscription-vs-cartridge-cost` | Printer Ink Subscription vs. Cartridge Cost Calculator |
| C9-106 | `/guides/foreign-transaction-atm-fee-comparison` | Foreign Transaction and ATM Fee Comparison Calculator |
| C9-107 | `/guides/software-subscription-seat-utilization` | Software Subscription Seat Utilization Calculator |
| C9-108 | `/guides/compare-usps-postage-shipping-cost` | USPS Postage and Shipping Cost Comparison Calculator |
| C9-109 | `/es/guides/aumento-pago-hipoteca-deficit-escrow` | ¿Por qué subió mi pago hipotecario por un déficit de escrow? |
| C9-110 | `/es/guides/costo-aire-acondicionado-ventana-vs-portatil` | Aire acondicionado de ventana vs. portátil: costo de uso |
| C9-111 | `/es/guides/hibrido-vs-gasolina-punto-equilibrio` | Carro híbrido vs. gasolina: calculadora de punto de equilibrio |
| C9-112 | `/es/guides/comprar-carro-arrendado-o-devolver` | ¿Comprar o devolver mi carro arrendado? Calculadora de costos |
| C9-113 | `/es/guides/costo-fuga-agua-medidor` | Calculadora del costo de una posible fuga de agua |
| C9-114 | `/es/guides/meta-fondo-emergencia-calculadora` | Calculadora para determinar tu fondo de emergencia |
| C9-115 | `/es/guides/transferencia-saldo-tarjeta-punto-equilibrio` | Transferencia de saldo de tarjeta: calculadora de punto de equilibrio |
| C9-116 | `/es/guides/refinanciar-hipoteca-punto-equilibrio` | Refinanciar una hipoteca: calculadora de costos y punto de equilibrio |
| C9-117 | `/es/guides/comparar-ofertas-trabajo-compensacion-total` | Comparador de ofertas de trabajo y compensación total |
| C9-118 | `/es/guides/comparar-plan-salud-hdhp-ppo` | Plan de salud HDHP vs. PPO: calculadora de costos |
| C9-119 | `/es/guides/reparar-o-reemplazar-carro` | ¿Reparar o reemplazar mi carro? Calculadora de costos |
| C9-120 | `/es/guides/mejorar-router-o-plan-internet` | ¿Mejorar el router o el plan de internet? Calculadora de costos |

## Implementation boundaries

Eight English tools use independent bounded numerical scenarios: comparable final-tank fuel use, same-trip airport costs, usable diluted-product unit cost, spoilage-adjusted unit economics, entered printing plan/overage blocks, matched purchase and withdrawal costs, paid seat utilization and contractual timing, and comparable verified domestic USPS quotes. USPS official quote calculator and domestic shipment guidance are linked. No live postage table, service eligibility or delivery guarantee is inferred. Concentration arithmetic is only for costing a user-confirmed label ratio; not chemical preparation or safety advice. No current prices, exchange rates, contract terms, food safety windows, savings guarantees or mandatory fees are assumed. Use actual quotes and applicable conditions.

Twelve Spanish products preserve English mathematical engines rather than copying them; three legacy English engine interfaces are adapted into the shared result shape. Inputs, output labels, known result messages, explanatory text, formula, limitations, table text and explicit copy/print controls are localized. The localized input boundary validates drafts and returns Spanish errors. USD and decimal-point conventions are explicit. The English calculation engines and existing published dates are unchanged. The twelve English pages add reciprocal alternate metadata; `lib/locales.ts` explicitly maps the pairs. English and Spanish share the existing consent/privacy mechanism, with no new storage, provider events, private query state or dependencies. `TechTable` adds a default-preserving optional Spanish label; its default English behavior is unchanged. Source documents from the English guide are reused and identified as English when appropriate. No authoritative translation of legal/contract terms is implied.

## Development verification (executed here)

- 134 new regular model groups; six regular suites 843/843 passed. Cases cover default, edited, invalid and boundary scenarios and twelve EN/ES numerical parity checks. Pure-model TypeScript passes strict ES2017 with ES2023/DOM libraries, including unused-local/parameter checks. 79 modified/new TS/TSX/MJS syntax checks passed. New browser spec is authored, not executed here.
- Registry validates 272 guides; tool source-anchor check validates 271 tools (249 English, 22 Spanish). No duplicate slugs/URLs. Existing singleton-cluster advisory warnings retained. Source audit regenerated and verified: 239 old rows unchanged, twelve translated English rows updated, 20 new rows. Locale contracts 6/6, GROWTH-2 19/19, DEV-2 31/31, TOOL-UX 63/63, FOUNDATIONS-1 1430/1430 and 4/4 audit groups passed; CONTENT-8 individual suites passed; GSC 33 passed and one existing skip. Available historical unit batches 66–131, coverage and GROWTH-1 passed.
- Exact parent tree reconstructed from all owner-listed Git blobs, accounting for Windows line endings. No dependency or lockfile changes. Full aggregate `test-guides` is blocked in this workspace by the absent installed `@noble/hashes` package (batch1/file QA); installed Next documentation, ESLint, React/Next type-check/build, actual Playwright collection/execution, source-link HTTP sweep and native PowerShell are owner-local gates. No claim of browser/visual/manual acceptance, production deployment or indexing.
- Source scan: 32 new or revised guides, 96 source files, 31 unique literal external URLs; dry run only. Public source research informed new English tools. Source reachability, source support for editorial text and Spanish editorial review are required locally; warnings need manual resolution.
- DEV-2 static scope: full fallback, because shared locale mapping and locale-aware table UI are involved. Do not weaken the classifier to force selected qualification. Scope includes 20 new guides and 12 metadata revisions. Preserve all prior tests and full CI requirements.

## Owner-local qualification and review

Use `Install-CONTENT9G.ps1` and `Qualify-CONTENT9G.ps1` from the guarded development package. The runner preflights actual browser collection and verifies the full fallback gate (expected 854 required Chromium passes and 272 optional initial screenshot skips based on the archived 9F inventory plus authored registrations). The focused Firefox/WebKit matrix contains 73 tests per engine: 23 G scenarios, 30 locale scenarios (27 paired routes plus three global cases), and 20 new structural scenarios. It also captures 20 populated and 20 initial desktop/mobile scenarios (80 PNGs total). Browser counts remain predictions until actual collection/run. The separate matrix and visual configs do not overwrite the full coverage report. All nonoptional tests must pass without retries, unexpected skips or flakiness. Existing worker budget remains 8 functional / 4 populated / 1 initial; no server on port 3100 beforehand. Local analytics remain disabled.

Review every guide at desktop/mobile size, English/Spanish reciprocity and fallback navigation, Spanish copy and formatting, quote and fee definitions, numerical boundary states, source warnings, and native print/cancellation. Source and visual outputs contain synthetic examples only. Archive is local, outside Git. If qualification fails, stop and report exact failure; do not reinstall on a staged candidate or weaken tests. Once manual acceptance is documented, commit G only; do not push, merge, deploy or submit URLs. CONTENT-9H must audit the integrated 120 additions, run the comprehensive ordinary and relevant cross-browser qualification, then prepare owner-authorized release and bulk verification.


## Owner-local closeout — December 21, 2026

G committed at `4daee18c3ee3432d4fe0b7b17c43433c0c86dc2d`, exact tree `b89ccf04f5ba9443c98e4dc7e98339b454f4d1e3`. Automated candidate qualification passed: full fallback and 272/271 coverage, 146 focused Firefox/WebKit passes, 20 populated and 20 initial scenarios, 80 PNG integrity checks. The original manual prompt was blank and its guard threw before the separately entered commit; the owner subsequently confirmed proceeding with H4 after the consolidated manual-acceptance request. This is owner acceptance, not independent verification of each manual test. H supersedes pending qualification statements above; no production publication yet.
