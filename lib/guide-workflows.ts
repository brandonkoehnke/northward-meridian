/** Ordered, bounded workflows; deliberately do not fill these with generic cluster entries. */
export const curatedRelated: Readonly<Record<string, readonly string[]>> = {
  "investment-fee-impact-calculator": ["annualized-investment-return-calculator", "dividend-reinvestment-calculator", "savings-goal-calculator", "retirement-contribution-gap-calculator"],
  "annualized-investment-return-calculator": ["investment-fee-impact-calculator", "dividend-reinvestment-calculator", "net-present-value-payback-calculator", "real-return-purchasing-power-calculator", "time-value-of-money-calculator"],
  "dividend-reinvestment-calculator": ["investment-fee-impact-calculator", "annualized-investment-return-calculator", "savings-goal-calculator", "retirement-contribution-gap-calculator"],
  "net-present-value-payback-calculator": ["annualized-investment-return-calculator", "fixed-rate-bond-price-yield-calculator", "time-value-of-money-calculator", "opportunity-cost-calculator"],
  "portfolio-allocation-rebalance-calculator": ["investment-fee-impact-calculator", "net-present-value-payback-calculator", "retirement-contribution-gap-calculator", "opportunity-cost-calculator"],
  "fixed-rate-bond-price-yield-calculator": ["annualized-investment-return-calculator", "net-present-value-payback-calculator", "time-value-of-money-calculator", "apy-apr-effective-rate-converter"],
  "engineering-unit-conversion-workbench": ["dimensional-analysis-checker", "fuel-economy-consumption-converter", "engineering-notation-prefix-parser", "thread-pitch-tpi-converter"],
  "dimensional-analysis-checker": ["engineering-unit-conversion-workbench", "engineering-notation-prefix-parser", "analog-signal-scaling-calculator"],
  "date-elapsed-time-calculator": ["engineering-unit-conversion-workbench", "dimensional-analysis-checker", "passport-arrival-before-trip-planner", "airline-24-hour-cancellation-rule-checker"],
  "fuel-economy-consumption-converter": ["engineering-unit-conversion-workbench", "annualized-investment-return-calculator", "hybrid-vs-gas-break-even-calculator", "highway-speed-fuel-cost-time-savings"],
  "sensible-latent-heat-calculator": ["thermal-resistance-conduction-calculator", "gas-vs-electric-water-heater-cost", "heat-pump-vs-gas-furnace-cost"],
  "thermal-resistance-conduction-calculator": ["sensible-latent-heat-calculator", "reynolds-number-flow-regime-calculator", "air-sealing-insulation-payback", "window-replacement-energy-payback", "area-volume-surface-area-calculator"],
  "reynolds-number-flow-regime-calculator": ["pipe-pressure-loss-calculator", "bernoulli-pressure-velocity-head-calculator", "pump-hydraulic-power-calculator", "compressed-air-volume-cost-calculator", "water-meter-leak-cost-calculator", "area-volume-surface-area-calculator"],
  "bernoulli-pressure-velocity-head-calculator": ["reynolds-number-flow-regime-calculator", "pipe-pressure-loss-calculator", "pump-hydraulic-power-calculator", "water-meter-leak-cost-calculator", "compressed-air-volume-cost-calculator"],
  "pipe-pressure-loss-calculator": ["reynolds-number-flow-regime-calculator", "bernoulli-pressure-velocity-head-calculator", "pump-hydraulic-power-calculator", "compressed-air-volume-cost-calculator", "water-meter-leak-cost-calculator"],
  "pump-hydraulic-power-calculator": ["pipe-pressure-loss-calculator", "bernoulli-pressure-velocity-head-calculator", "sensible-latent-heat-calculator", "motor-electricity-cost-calculator", "vfd-energy-savings-payback-calculator", "mechanical-power-torque-rpm-calculator"],
  "ohms-law-power-calculator": ["series-parallel-resistance-calculator", "ac-single-three-phase-power-calculator", "dc-ac-voltage-drop-calculator", "led-series-resistor-tolerance-check", "voltage-divider-loading-calculator"],
  "series-parallel-resistance-calculator": ["ohms-law-power-calculator", "series-parallel-capacitance-calculator", "dc-ac-voltage-drop-calculator", "voltage-divider-loading-calculator", "resistor-color-code-tolerance-visualizer"],
  "series-parallel-capacitance-calculator": ["series-parallel-resistance-calculator", "series-rlc-impedance-resonance-calculator", "power-factor-correction-calculator", "capacitor-code-value-decoder", "rc-time-constant-settling-calculator"],
  "ac-single-three-phase-power-calculator": ["power-factor-correction-calculator", "dc-ac-voltage-drop-calculator", "transformer-turns-ratio-calculator", "motor-electricity-cost-calculator", "ups-watts-va-capacity-check"],
  "power-factor-correction-calculator": ["ac-single-three-phase-power-calculator", "series-parallel-capacitance-calculator", "series-rlc-impedance-resonance-calculator", "motor-electricity-cost-calculator", "vfd-energy-savings-payback-calculator"],
  "dc-ac-voltage-drop-calculator": ["ohms-law-power-calculator", "ac-single-three-phase-power-calculator", "power-factor-correction-calculator", "current-loop-compliance-voltage-calculator", "rv-shore-power-load-checker"],
  "series-rlc-impedance-resonance-calculator": ["series-parallel-capacitance-calculator", "rms-peak-peak-to-peak-calculator", "power-factor-correction-calculator", "inductor-reactance-marking-calculator", "rc-time-constant-settling-calculator"],
  "transformer-turns-ratio-calculator": ["ac-single-three-phase-power-calculator", "series-rlc-impedance-resonance-calculator", "ohms-law-power-calculator", "ups-watts-va-capacity-check", "can-this-op-amp-work-with-my-supply-voltage"],
  "battery-series-parallel-calculator": ["ohms-law-power-calculator", "series-parallel-resistance-calculator", "dc-ac-voltage-drop-calculator", "power-bank-wh-airplane-carry-on-checker", "forklift-battery-charging-cost-calculator"],
  "rms-peak-peak-to-peak-calculator": ["ac-single-three-phase-power-calculator", "series-rlc-impedance-resonance-calculator", "transformer-turns-ratio-calculator", "sampling-aliasing-demonstrator", "oscilloscope-probe-loading-checker"],
  "stress-strain-youngs-modulus-calculator": ["beam-deflection-bending-stress-calculator", "euler-column-buckling-calculator", "area-moment-of-inertia-calculator", "thermal-expansion-fit-calculator", "hole-pin-clearance-calculator"],
  "beam-deflection-bending-stress-calculator": ["area-moment-of-inertia-calculator", "stress-strain-youngs-modulus-calculator", "euler-column-buckling-calculator", "spring-rate-series-parallel-calculator", "thermal-expansion-fit-calculator"],
  "area-moment-of-inertia-calculator": ["beam-deflection-bending-stress-calculator", "shaft-torsion-calculator", "mass-moment-of-inertia-calculator", "hole-pin-clearance-calculator", "thermal-expansion-fit-calculator"],
  "shaft-torsion-calculator": ["area-moment-of-inertia-calculator", "mechanical-power-torque-rpm-calculator", "mass-moment-of-inertia-calculator", "compound-gear-ratio-calculator", "machining-speed-feed-converter"],
  "static-kinetic-friction-calculator": ["mechanical-power-torque-rpm-calculator", "stress-strain-youngs-modulus-calculator", "motion-profile-time-distance-calculator", "compound-gear-ratio-calculator"],
  "bolt-preload-torque-estimator": ["stress-strain-youngs-modulus-calculator", "area-moment-of-inertia-calculator", "thread-pitch-tpi-converter", "tolerance-stackup-calculator"],
  "bearing-l10-life-calculator": ["mechanical-power-torque-rpm-calculator", "shaft-torsion-calculator", "machining-speed-feed-converter", "motor-electricity-cost-calculator"],
  "euler-column-buckling-calculator": ["area-moment-of-inertia-calculator", "stress-strain-youngs-modulus-calculator", "beam-deflection-bending-stress-calculator", "spring-rate-series-parallel-calculator", "thermal-expansion-fit-calculator"],
  "mechanical-power-torque-rpm-calculator": ["shaft-torsion-calculator", "mass-moment-of-inertia-calculator", "motor-electricity-cost-calculator", "compound-gear-ratio-calculator"],
  "mass-moment-of-inertia-calculator": ["mechanical-power-torque-rpm-calculator", "area-moment-of-inertia-calculator", "motion-profile-time-distance-calculator", "lead-screw-step-resolution-calculator"],
  "percentage-change-difference-calculator": ["ratio-proportion-calculator", "weighted-average-calculator", "how-much-raise-changing-jobs-worth-it", "real-return-purchasing-power-calculator"],
  "ratio-proportion-calculator": ["percentage-change-difference-calculator", "weighted-average-calculator", "area-volume-surface-area-calculator", "concentrated-product-dilution-cost", "photo-print-resolution-crop-planner"],
  "weighted-average-calculator": ["descriptive-statistics-calculator", "sample-size-margin-of-error-calculator", "percentage-change-difference-calculator", "effective-compensation-calculator", "job-offer-total-compensation-calculator"],
  "linear-bilinear-interpolation-calculator": ["linear-regression-correlation-calculator", "linear-equation-system-solver", "sensor-two-point-calibration-calculator", "pt100-pt1000-rtd-temperature-calculator"],
  "significant-figures-rounding-calculator": ["measurement-uncertainty-propagation-calculator", "descriptive-statistics-calculator", "engineering-notation-prefix-parser", "adc-resolution-range-calculator"],
  "triangle-geometry-calculator": ["area-volume-surface-area-calculator", "linear-bilinear-interpolation-calculator", "drill-point-length-calculator", "will-furniture-fit-through-doorway"],
  "area-volume-surface-area-calculator": ["triangle-geometry-calculator", "ratio-proportion-calculator", "pallet-container-cube-utilization-calculator", "shipping-box-fit-dim-optimizer"],
  "linear-equation-system-solver": ["linear-regression-correlation-calculator", "linear-bilinear-interpolation-calculator", "sensor-two-point-calibration-calculator", "analog-signal-scaling-calculator"],
  "descriptive-statistics-calculator": ["process-capability-cp-cpk-calculator", "confidence-interval-calculator", "linear-regression-correlation-calculator", "tolerance-stackup-calculator", "sensor-two-point-calibration-calculator"],
  "process-capability-cp-cpk-calculator": ["descriptive-statistics-calculator", "measurement-uncertainty-propagation-calculator", "confidence-interval-calculator", "tolerance-stackup-calculator", "cycle-time-throughput-oee-calculator"],
  "confidence-interval-calculator": ["descriptive-statistics-calculator", "sample-size-margin-of-error-calculator", "sensor-two-point-calibration-calculator", "tolerance-stackup-calculator"],
  "sample-size-margin-of-error-calculator": ["confidence-interval-calculator", "descriptive-statistics-calculator", "cycle-time-throughput-oee-calculator", "production-line-bottleneck-calculator"],
  "linear-regression-correlation-calculator": ["descriptive-statistics-calculator", "linear-bilinear-interpolation-calculator", "linear-equation-system-solver", "sensor-two-point-calibration-calculator", "analog-signal-scaling-calculator"],
  "measurement-uncertainty-propagation-calculator": ["descriptive-statistics-calculator", "process-capability-cp-cpk-calculator", "significant-figures-rounding-calculator", "adc-resolution-range-calculator", "tolerance-stackup-calculator"],
  "rental-car-prepaid-fuel-comparison": ["rental-car-toll-plan-worth-it", "highway-speed-fuel-cost-time-savings", "compare-commute-costs"],
  "airport-parking-vs-rideshare-cost": ["rental-car-toll-plan-worth-it", "precheck-global-entry-nexus-clear-comparison", "compare-commute-costs"],
  "concentrated-product-dilution-cost": ["appliance-running-cost-calculator", "bulk-buying-spoilage-break-even"],
  "bulk-buying-spoilage-break-even": ["can-chest-freezer-save-money", "appliance-running-cost-calculator"],
  "printer-subscription-vs-cartridge-cost": ["appliance-running-cost-calculator", "bulk-buying-spoilage-break-even"],
  "foreign-transaction-atm-fee-comparison": ["premium-credit-card-annual-fee", "basic-economy-vs-main-cabin-real-cost"],
  "software-subscription-seat-utilization": ["api-pagination-call-time-calculator", "cloud-storage-cost-per-tb-year", "inference-throughput-capacity-calculator"],
  "compare-usps-postage-shipping-cost": ["shipping-box-fit-dim-optimizer", "usps-shipping-label-created-awaiting-item", "usps-in-transit-next-facility-arriving-late"],
  "aumento-pago-hipoteca-deficit-escrow": ["refinanciar-hipoteca-punto-equilibrio", "meta-fondo-emergencia-calculadora"],
  "costo-aire-acondicionado-ventana-vs-portatil": ["costo-fuga-agua-medidor"],
  "hibrido-vs-gasolina-punto-equilibrio": ["comprar-carro-arrendado-o-devolver", "reparar-o-reemplazar-carro"],
  "comprar-carro-arrendado-o-devolver": ["hibrido-vs-gasolina-punto-equilibrio", "reparar-o-reemplazar-carro", "que-pasa-si-debo-mas-de-lo-que-vale-mi-carro"],
  "costo-fuga-agua-medidor": ["costo-aire-acondicionado-ventana-vs-portatil"],
  "meta-fondo-emergencia-calculadora": ["transferencia-saldo-tarjeta-punto-equilibrio", "refinanciar-hipoteca-punto-equilibrio", "aumento-pago-hipoteca-deficit-escrow"],
  "transferencia-saldo-tarjeta-punto-equilibrio": ["meta-fondo-emergencia-calculadora", "refinanciar-hipoteca-punto-equilibrio"],
  "refinanciar-hipoteca-punto-equilibrio": ["aumento-pago-hipoteca-deficit-escrow", "meta-fondo-emergencia-calculadora"],
  "comparar-ofertas-trabajo-compensacion-total": ["cuanto-aumento-sueldo-cambiar-trabajo", "comparar-plan-salud-hdhp-ppo"],
  "comparar-plan-salud-hdhp-ppo": ["comparar-ofertas-trabajo-compensacion-total", "meta-fondo-emergencia-calculadora"],
  "reparar-o-reemplazar-carro": ["comprar-carro-arrendado-o-devolver", "hibrido-vs-gasolina-punto-equilibrio"],
  "why-do-my-photos-show-todays-date": [
    "photo-date-checker",
    "google-takeout-json-files-not-matching-photos",
    "which-google-takeout-files-can-i-delete",
    "extract-multiple-google-takeout-zip-files",
    "exif-gps-privacy-checker"
  ],
  "photo-date-checker": [
    "why-do-my-photos-show-todays-date",
    "google-takeout-json-files-not-matching-photos",
    "which-google-takeout-files-can-i-delete",
    "exif-gps-privacy-checker",
    "extract-multiple-google-takeout-zip-files"
  ],
  "google-takeout-json-files-not-matching-photos": [
    "why-do-my-photos-show-todays-date",
    "photo-date-checker",
    "which-google-takeout-files-can-i-delete",
    "extract-multiple-google-takeout-zip-files",
    "compare-two-folders-backup-checker"
  ],
  "which-google-takeout-files-can-i-delete": [
    "google-takeout-json-files-not-matching-photos",
    "photo-date-checker",
    "why-do-my-photos-show-todays-date",
    "verify-sha256-checksum",
    "find-duplicate-files-different-names",
    "compare-two-folders-backup-checker"
  ],
  "extract-multiple-google-takeout-zip-files": [
    "google-takeout-json-files-not-matching-photos",
    "zip-extraction-disk-space-needed",
    "windows-zip-destination-path-too-long",
    "compare-two-folders-backup-checker",
    "which-google-takeout-files-can-i-delete"
  ],
  "compare-two-folders-backup-checker": [
    "find-duplicate-files-different-names",
    "verify-sha256-checksum",
    "extract-multiple-google-takeout-zip-files",
    "do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive",
    "cross-platform-file-name-path-compatibility-checker"
  ],
  "find-duplicate-files-different-names": [
    "compare-two-folders-backup-checker",
    "verify-sha256-checksum",
    "which-google-takeout-files-can-i-delete",
    "do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive"
  ],
  "verify-sha256-checksum": [
    "compare-two-folders-backup-checker",
    "find-duplicate-files-different-names",
    "which-google-takeout-files-can-i-delete"
  ],
  "exif-gps-privacy-checker": [
    "photo-date-checker",
    "why-do-my-photos-show-todays-date",
    "photo-print-resolution-crop-planner",
    "cross-platform-file-name-path-compatibility-checker"
  ],
  "photo-print-resolution-crop-planner": [
    "exif-gps-privacy-checker",
    "photo-date-checker",
    "why-do-my-photos-show-todays-date"
  ],
  "csv-import-preflight-checker": [
    "text-encoding-line-ending-checker",
    "cross-platform-file-name-path-compatibility-checker"
  ],
  "cross-platform-file-name-path-compatibility-checker": [
    "windows-zip-destination-path-too-long",
    "compare-two-folders-backup-checker",
    "csv-import-preflight-checker",
    "extract-multiple-google-takeout-zip-files",
    "exif-gps-privacy-checker"
  ],
  "text-encoding-line-ending-checker": [
    "csv-import-preflight-checker",
    "srt-webvtt-subtitle-preflight-checker"
  ],
  "srt-webvtt-subtitle-preflight-checker": [
    "text-encoding-line-ending-checker"
  ],
  "zip-extraction-disk-space-needed": [
    "extract-multiple-google-takeout-zip-files",
    "windows-zip-destination-path-too-long",
    "file-too-large-for-fat32",
    "size-on-disk-larger-than-file-size"
  ],
  "windows-zip-destination-path-too-long": [
    "cross-platform-file-name-path-compatibility-checker",
    "extract-multiple-google-takeout-zip-files",
    "zip-extraction-disk-space-needed",
    "file-too-large-for-fat32"
  ],
  "revisar-csv-delimitador-codificacion-filas": [
    "revisar-metadatos-exif-gps-fotos"
  ],
  "revisar-metadatos-exif-gps-fotos": [
    "revisar-csv-delimitador-codificacion-filas"
  ],
  "savings-goal-calculator": ["loan-amortization-extra-payment-calculator", "zero-percent-financing-vs-cash", "early-payment-discount-vs-keep-cash", "how-much-is-working-from-home-worth", "apy-apr-effective-rate-converter", "real-return-purchasing-power-calculator"],
  "loan-amortization-extra-payment-calculator": ["savings-goal-calculator", "auto-loan-refinance-longer-term-cost", "mortgage-discount-points-break-even", "extra-principal-to-remove-pmi", "is-gap-insurance-worth-it", "debt-payoff-strategy-calculator"],
  "debt-payoff-strategy-calculator": ["loan-amortization-extra-payment-calculator", "credit-card-interest-after-paying-off-balance", "savings-goal-calculator", "auto-loan-refinance-longer-term-cost"],
  "apy-apr-effective-rate-converter": ["savings-goal-calculator", "loan-amortization-extra-payment-calculator", "real-return-purchasing-power-calculator", "zero-percent-financing-vs-cash"],
  "real-return-purchasing-power-calculator": ["savings-goal-calculator", "apy-apr-effective-rate-converter", "effective-compensation-calculator", "zero-percent-financing-vs-cash", "retirement-contribution-gap-calculator"],
  "effective-compensation-calculator": ["how-much-raise-changing-jobs-worth-it", "what-freelance-hourly-rate-equals-my-salary", "how-much-is-working-from-home-worth", "compare-commute-costs", "is-unlimited-pto-better-than-fixed-pto", "retirement-contribution-gap-calculator"],
  "zero-percent-financing-vs-cash": ["savings-goal-calculator", "loan-amortization-extra-payment-calculator", "credit-card-interest-after-paying-off-balance", "extra-principal-to-remove-pmi", "mortgage-discount-points-break-even", "mortgage-escrow-shortage-payment-increase"],
  "early-payment-discount-vs-keep-cash": ["savings-goal-calculator", "loan-amortization-extra-payment-calculator"],
  "mortgage-cash-flow-calculator": ["extra-mortgage-payment-vs-invest", "loan-amortization-extra-payment-calculator", "mortgage-discount-points-break-even", "extra-principal-to-remove-pmi", "mortgage-escrow-shortage-payment-increase"],
  "extra-mortgage-payment-vs-invest": ["mortgage-cash-flow-calculator", "loan-amortization-extra-payment-calculator", "apy-apr-effective-rate-converter", "real-return-purchasing-power-calculator", "savings-goal-calculator", "extra-principal-to-remove-pmi"],
  "opportunity-cost-calculator": ["time-value-of-money-calculator", "savings-goal-calculator", "extra-mortgage-payment-vs-invest", "real-return-purchasing-power-calculator", "zero-percent-financing-vs-cash", "debt-payoff-strategy-calculator"],
  "time-value-of-money-calculator": ["opportunity-cost-calculator", "savings-goal-calculator", "apy-apr-effective-rate-converter", "real-return-purchasing-power-calculator", "loan-amortization-extra-payment-calculator", "retirement-contribution-gap-calculator"],
  "retirement-contribution-gap-calculator": ["savings-goal-calculator", "real-return-purchasing-power-calculator", "time-value-of-money-calculator", "effective-compensation-calculator", "401k-max-out-early-miss-employer-match", "401k-employer-match-vesting-leaving-job"],
  "raid-zfs-usable-capacity-calculator": [
    "should-i-buy-a-nas-or-use-cloud-storage",
    "usb-drive-smaller-than-advertised-capacity-checker",
    "backup-retention-storage-planner"
  ],
  "backup-retention-storage-planner": [
    "do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive",
    "raid-zfs-usable-capacity-calculator",
    "backup-restore-time-cost-calculator"
  ],
  "backup-restore-time-cost-calculator": [
    "cloud-backup-upload-time-calculator",
    "backup-retention-storage-planner",
    "cloud-storage-cost-per-tb-year"
  ],
  "ssd-endurance-tbw-dwpd-calculator": [
    "why-is-my-external-ssd-so-slow",
    "pcie-lane-bandwidth-calculator",
    "backup-retention-storage-planner"
  ],
  "router-vs-internet-plan-upgrade": [
    "is-gigabit-internet-worth-it",
    "ethernet-stuck-at-100-mbps",
    "wifi-link-rate-transfer-time-calculator"
  ],
  "display-bandwidth-monitor-scaling-calculator": [
    "usb-c-dock-only-one-monitor",
    "usb-c-monitor-not-working",
    "pcie-lane-bandwidth-calculator"
  ],
  "text-json-csv-byte-size-inspector": [
    "text-encoding-line-ending-checker",
    "csv-import-preflight-checker",
    "api-pagination-call-time-calculator"
  ],
  "internet-data-cap-planner": [
    "is-gigabit-internet-worth-it",
    "router-vs-internet-plan-upgrade",
    "cloud-backup-upload-time-calculator"
  ],
  "api-pagination-call-time-calculator": [
    "text-json-csv-byte-size-inspector",
    "inference-throughput-capacity-calculator"
  ],
  "ipv4-subnet-vlsm-planner": [
    "ethernet-stuck-at-100-mbps",
    "ipv6-prefix-subnet-planner",
    "dns-ttl-cache-expiry-calculator"
  ],
  "ipv6-prefix-subnet-planner": [
    "ipv4-subnet-vlsm-planner",
    "dns-ttl-cache-expiry-calculator"
  ],
  "local-llm-vram-context-calculator": [
    "inference-throughput-capacity-calculator",
    "embedding-vector-storage-calculator",
    "pcie-lane-bandwidth-calculator"
  ],
  "embedding-vector-storage-calculator": [
    "local-llm-vram-context-calculator",
    "text-json-csv-byte-size-inspector",
    "cloud-storage-cost-per-tb-year"
  ],
  "inference-throughput-capacity-calculator": [
    "local-llm-vram-context-calculator",
    "api-pagination-call-time-calculator",
    "embedding-vector-storage-calculator"
  ],
  "dns-ttl-cache-expiry-calculator": [
    "ipv4-subnet-vlsm-planner",
    "ipv6-prefix-subnet-planner"
  ],
  "pcie-lane-bandwidth-calculator": [
    "why-is-my-external-ssd-so-slow",
    "display-bandwidth-monitor-scaling-calculator",
    "local-llm-vram-context-calculator"
  ],
  "wifi-link-rate-transfer-time-calculator": [
    "router-vs-internet-plan-upgrade",
    "is-gigabit-internet-worth-it",
    "why-is-my-external-ssd-so-slow"
  ],
  "video-recording-storage-bitrate-calculator": [
    "timelapse-camera-storage-battery-planner",
    "audio-pcm-storage-calculator",
    "raid-zfs-usable-capacity-calculator"
  ],
  "audio-pcm-storage-calculator": [
    "video-recording-storage-bitrate-calculator",
    "text-json-csv-byte-size-inspector"
  ],
  "cloud-storage-cost-per-tb-year": [
    "should-i-buy-a-nas-or-use-cloud-storage",
    "cloud-backup-upload-time-calculator",
    "backup-restore-time-cost-calculator"
  ],
  "binary-hex-ieee754-inspector": [
    "modbus-register-float-decoder",
    "text-json-csv-byte-size-inspector",
    "engineering-notation-prefix-parser"
  ],
  "engineering-notation-prefix-parser": [
    "smd-resistor-marking-decoder",
    "capacitor-code-value-decoder",
    "inductor-reactance-marking-calculator"
  ],
  "adc-resolution-range-calculator": [
    "can-this-op-amp-work-with-my-supply-voltage",
    "voltage-divider-loading-calculator",
    "sampling-aliasing-demonstrator",
    "daq-sample-rate-storage-calculator"
  ],
  "digital-logic-level-compatibility-checker": [
    "i2c-pull-up-resistor-range-checker",
    "can-this-op-amp-work-with-my-supply-voltage",
    "voltage-divider-loading-calculator"
  ],
  "voltage-divider-loading-calculator": [
    "adc-resolution-range-calculator",
    "led-series-resistor-tolerance-check",
    "rc-time-constant-settling-calculator"
  ],
  "oscilloscope-probe-loading-checker": [
    "adc-resolution-range-calculator",
    "rc-time-constant-settling-calculator",
    "voltage-divider-loading-calculator"
  ],
  "spi-transfer-time-calculator": [
    "uart-baud-rate-clock-tolerance-checker",
    "i2c-pull-up-resistor-range-checker",
    "daq-sample-rate-storage-calculator"
  ],
  "rc-time-constant-settling-calculator": [
    "voltage-divider-loading-calculator",
    "oscilloscope-probe-loading-checker",
    "capacitor-code-value-decoder"
  ],
  "capacitor-code-value-decoder": [
    "engineering-notation-prefix-parser",
    "rc-time-constant-settling-calculator",
    "smd-resistor-marking-decoder"
  ],
  "smd-resistor-marking-decoder": [
    "resistor-color-code-tolerance-visualizer",
    "engineering-notation-prefix-parser",
    "voltage-divider-loading-calculator"
  ],
  "inductor-reactance-marking-calculator": [
    "engineering-notation-prefix-parser",
    "rc-time-constant-settling-calculator",
    "capacitor-code-value-decoder"
  ],
  "resistor-color-code-tolerance-visualizer": [
    "smd-resistor-marking-decoder",
    "voltage-divider-loading-calculator",
    "engineering-notation-prefix-parser"
  ],
  "sampling-aliasing-demonstrator": [
    "adc-resolution-range-calculator",
    "daq-sample-rate-storage-calculator",
    "oscilloscope-probe-loading-checker"
  ],
  "pt100-pt1000-rtd-temperature-calculator": [
    "thermocouple-mv-temperature-calculator",
    "analog-signal-scaling-calculator",
    "adc-resolution-range-calculator"
  ],
  "thermocouple-mv-temperature-calculator": [
    "pt100-pt1000-rtd-temperature-calculator",
    "adc-resolution-range-calculator",
    "analog-signal-scaling-calculator"
  ],
  "current-loop-compliance-voltage-calculator": [
    "analog-signal-scaling-calculator",
    "voltage-divider-loading-calculator",
    "daq-sample-rate-storage-calculator"
  ],
  "modbus-register-float-decoder": [
    "binary-hex-ieee754-inspector",
    "spi-transfer-time-calculator",
    "uart-baud-rate-clock-tolerance-checker"
  ],
  "analog-signal-scaling-calculator": [
    "current-loop-compliance-voltage-calculator",
    "adc-resolution-range-calculator",
    "pt100-pt1000-rtd-temperature-calculator"
  ],
  "encoder-ppr-cpr-resolution-calculator": [
    "analog-signal-scaling-calculator",
    "sampling-aliasing-demonstrator",
    "daq-sample-rate-storage-calculator"
  ],
  "daq-sample-rate-storage-calculator": [
    "adc-resolution-range-calculator",
    "sampling-aliasing-demonstrator",
    "video-recording-storage-bitrate-calculator",
    "backup-retention-storage-planner"
  ],
  "can-this-op-amp-work-with-my-supply-voltage": [
    "digital-logic-level-compatibility-checker",
    "voltage-divider-loading-calculator",
    "adc-resolution-range-calculator"
  ],
  "i2c-pull-up-resistor-range-checker": [
    "digital-logic-level-compatibility-checker",
    "spi-transfer-time-calculator",
    "modbus-register-float-decoder"
  ],
  "uart-baud-rate-clock-tolerance-checker": [
    "spi-transfer-time-calculator",
    "modbus-register-float-decoder",
    "binary-hex-ieee754-inspector"
  ],
  "led-series-resistor-tolerance-check": [
    "resistor-color-code-tolerance-visualizer",
    "smd-resistor-marking-decoder",
    "voltage-divider-loading-calculator"
  ],
  "thread-pitch-tpi-converter": [
    "lead-screw-step-resolution-calculator",
    "engineering-notation-prefix-parser",
    "hole-pin-clearance-calculator"
  ],
  "tolerance-stackup-calculator": [
    "hole-pin-clearance-calculator",
    "thermal-expansion-fit-calculator",
    "spring-rate-series-parallel-calculator"
  ],
  "lead-screw-step-resolution-calculator": [
    "thread-pitch-tpi-converter",
    "encoder-ppr-cpr-resolution-calculator",
    "motion-profile-time-distance-calculator"
  ],
  "compound-gear-ratio-calculator": [
    "pulley-belt-speed-calculator",
    "lead-screw-step-resolution-calculator",
    "motor-electricity-cost-calculator"
  ],
  "pulley-belt-speed-calculator": [
    "compound-gear-ratio-calculator",
    "motion-profile-time-distance-calculator",
    "lead-screw-step-resolution-calculator"
  ],
  "thermal-expansion-fit-calculator": [
    "hole-pin-clearance-calculator",
    "tolerance-stackup-calculator",
    "pt100-pt1000-rtd-temperature-calculator"
  ],
  "hole-pin-clearance-calculator": [
    "thermal-expansion-fit-calculator",
    "tolerance-stackup-calculator",
    "thread-pitch-tpi-converter"
  ],
  "machining-speed-feed-converter": [
    "drill-point-length-calculator",
    "compound-gear-ratio-calculator",
    "thread-pitch-tpi-converter"
  ],
  "drill-point-length-calculator": [
    "machining-speed-feed-converter",
    "hole-pin-clearance-calculator",
    "thread-pitch-tpi-converter"
  ],
  "spring-rate-series-parallel-calculator": [
    "tolerance-stackup-calculator",
    "motion-profile-time-distance-calculator",
    "thermal-expansion-fit-calculator"
  ],
  "motion-profile-time-distance-calculator": [
    "lead-screw-step-resolution-calculator",
    "encoder-ppr-cpr-resolution-calculator",
    "warehouse-travel-distance-savings-calculator"
  ],
  "cycle-time-throughput-oee-calculator": [
    "production-line-bottleneck-calculator",
    "warehouse-travel-distance-savings-calculator",
    "motion-profile-time-distance-calculator"
  ],
  "production-line-bottleneck-calculator": [
    "cycle-time-throughput-oee-calculator",
    "warehouse-travel-distance-savings-calculator",
    "forklift-battery-charging-cost-calculator"
  ],
  "sensor-two-point-calibration-calculator": [
    "analog-signal-scaling-calculator",
    "pt100-pt1000-rtd-temperature-calculator",
    "thermocouple-mv-temperature-calculator"
  ],
  "vfd-energy-savings-payback-calculator": [
    "motor-electricity-cost-calculator",
    "compressed-air-volume-cost-calculator",
    "time-of-use-electricity-rate-plan-comparison"
  ],
  "motor-electricity-cost-calculator": [
    "vfd-energy-savings-payback-calculator",
    "compressed-air-volume-cost-calculator",
    "forklift-battery-charging-cost-calculator"
  ],
  "compressed-air-volume-cost-calculator": [
    "motor-electricity-cost-calculator",
    "vfd-energy-savings-payback-calculator",
    "cycle-time-throughput-oee-calculator"
  ],
  "forklift-battery-charging-cost-calculator": [
    "motor-electricity-cost-calculator",
    "warehouse-travel-distance-savings-calculator",
    "production-line-bottleneck-calculator"
  ],
  "pallet-container-cube-utilization-calculator": [
    "shipping-box-fit-dim-optimizer",
    "will-furniture-fit-through-doorway",
    "warehouse-travel-distance-savings-calculator"
  ],
  "warehouse-travel-distance-savings-calculator": [
    "cycle-time-throughput-oee-calculator",
    "production-line-bottleneck-calculator",
    "forklift-battery-charging-cost-calculator"
  ],
  "repair-or-replace-car-calculator": [
    "auto-loan-refinance-longer-term-cost",
    "new-vs-used-car-cost-calculator",
    "loan-amortization-extra-payment-calculator"
  ],
  "lease-vs-buy-car-calculator": [
    "prepay-lease-miles-vs-overage",
    "lease-buyout-vs-return-calculator",
    "auto-loan-term-comparison-calculator"
  ],
  "ev-vs-gas-car-cost-calculator": [
    "is-a-level-2-home-ev-charger-worth-it",
    "hybrid-vs-gas-break-even-calculator",
    "new-vs-used-car-cost-calculator"
  ],
  "new-vs-used-car-cost-calculator": [
    "repair-or-replace-car-calculator",
    "auto-loan-term-comparison-calculator",
    "cash-vs-finance-car-calculator"
  ],
  "auto-loan-term-comparison-calculator": [
    "loan-amortization-extra-payment-calculator",
    "car-down-payment-vs-cash-calculator",
    "lease-vs-buy-car-calculator"
  ],
  "hybrid-vs-gas-break-even-calculator": [
    "ev-vs-gas-car-cost-calculator",
    "highway-speed-fuel-cost-time-savings",
    "new-vs-used-car-cost-calculator"
  ],
  "lease-buyout-vs-return-calculator": [
    "prepay-lease-miles-vs-overage",
    "lease-vs-buy-car-calculator",
    "repair-or-replace-car-calculator"
  ],
  "cash-vs-finance-car-calculator": [
    "zero-percent-financing-vs-cash",
    "opportunity-cost-calculator",
    "car-down-payment-vs-cash-calculator"
  ],
  "car-down-payment-vs-cash-calculator": [
    "is-gap-insurance-worth-it",
    "auto-loan-term-comparison-calculator",
    "cash-vs-finance-car-calculator"
  ],
  "drop-collision-comprehensive-calculator": [
    "car-insurance-pay-in-full-vs-monthly",
    "is-gap-insurance-worth-it",
    "repair-or-replace-car-calculator"
  ],
  "tire-diameter-speedometer-error-calculator": [
    "winter-tires-second-set-cost-comparison",
    "is-tire-road-hazard-protection-worth-it",
    "highway-speed-fuel-cost-time-savings"
  ],
  "car-battery-parasitic-drain-calculator": [
    "idle-or-turn-car-off-fuel-efficiency",
    "how-much-money-save-changing-your-own-oil",
    "portable-power-station-shuts-off-with-battery-left"
  ],
  "appliance-running-cost-calculator": [
    "time-of-use-electricity-rate-plan-comparison",
    "refrigerator-replacement-energy-payback",
    "motor-electricity-cost-calculator"
  ],
  "home-battery-vs-generator-calculator": [
    "is-a-home-battery-backup-worth-it",
    "is-a-whole-house-generator-worth-it",
    "camping-power-station-daily-energy-planner"
  ],
  "refrigerator-replacement-energy-payback": [
    "can-chest-freezer-save-money",
    "appliance-running-cost-calculator",
    "dehumidifier-replacement-energy-payback"
  ],
  "window-replacement-energy-payback": [
    "is-a-home-energy-audit-worth-it",
    "air-sealing-insulation-payback",
    "hvac-repair-vs-replace-calculator"
  ],
  "hvac-repair-vs-replace-calculator": [
    "is-a-home-energy-audit-worth-it",
    "heat-pump-vs-gas-furnace-cost",
    "window-replacement-energy-payback"
  ],
  "heat-pump-vs-gas-furnace-cost": [
    "heat-pump-auxiliary-heat-cost",
    "propane-vs-electric-heating-cost",
    "hvac-repair-vs-replace-calculator"
  ],
  "propane-vs-electric-heating-cost": [
    "heat-pump-vs-gas-furnace-cost",
    "heat-pump-auxiliary-heat-cost",
    "air-sealing-insulation-payback"
  ],
  "air-sealing-insulation-payback": [
    "is-a-home-energy-audit-worth-it",
    "window-replacement-energy-payback",
    "hvac-repair-vs-replace-calculator"
  ],
  "air-purifier-annual-cost-calculator": [
    "appliance-running-cost-calculator",
    "refrigerator-replacement-energy-payback",
    "time-of-use-electricity-rate-plan-comparison"
  ],
  "resistance-heater-vs-heat-pump-cost": [
    "heat-pump-vs-gas-furnace-cost",
    "propane-vs-electric-heating-cost",
    "appliance-running-cost-calculator"
  ],
  "gas-vs-electric-water-heater-cost": [
    "repair-or-replace-water-heater",
    "propane-vs-electric-heating-cost",
    "heat-pump-vs-gas-furnace-cost"
  ],
  "induction-vs-gas-cooking-cost": [
    "appliance-running-cost-calculator",
    "gas-vs-electric-water-heater-cost",
    "time-of-use-electricity-rate-plan-comparison"
  ],
  "comfortable-home-affordability-calculator": [
    "mortgage-cash-flow-calculator",
    "mortgage-down-payment-vs-cash-calculator",
    "emergency-fund-target-calculator"
  ],
  "mortgage-refinance-cost-calculator": [
    "mortgage-cash-flow-calculator",
    "15-vs-30-year-mortgage-calculator",
    "loan-amortization-extra-payment-calculator"
  ],
  "emergency-fund-target-calculator": [
    "savings-goal-calculator",
    "emergency-fund-vs-debt-payoff",
    "severance-runway-calculator"
  ],
  "emergency-fund-vs-debt-payoff": [
    "emergency-fund-target-calculator",
    "debt-payoff-strategy-calculator",
    "savings-goal-calculator"
  ],
  "debt-consolidation-cost-calculator": [
    "debt-payoff-strategy-calculator",
    "balance-transfer-break-even-calculator",
    "loan-amortization-extra-payment-calculator"
  ],
  "balance-transfer-break-even-calculator": [
    "debt-consolidation-cost-calculator",
    "credit-card-interest-after-paying-off-balance",
    "debt-payoff-strategy-calculator"
  ],
  "mortgage-down-payment-vs-cash-calculator": [
    "extra-principal-to-remove-pmi",
    "comfortable-home-affordability-calculator",
    "mortgage-cash-flow-calculator"
  ],
  "15-vs-30-year-mortgage-calculator": [
    "loan-amortization-extra-payment-calculator",
    "mortgage-refinance-cost-calculator",
    "mortgage-cash-flow-calculator"
  ],
  "cd-early-withdrawal-break-even-calculator": [
    "apy-apr-effective-rate-converter",
    "savings-goal-calculator",
    "opportunity-cost-calculator"
  ],
  "home-insurance-deductible-break-even": [
    "home-insurance-claim-or-pay-out-of-pocket",
    "emergency-fund-target-calculator",
    "mortgage-cash-flow-calculator"
  ],
  "job-offer-total-compensation-calculator": [
    "effective-compensation-calculator",
    "relocation-package-value-calculator",
    "hdhp-vs-ppo-cost-calculator"
  ],
  "hdhp-vs-ppo-cost-calculator": [
    "job-offer-total-compensation-calculator",
    "hsa-vs-fsa-comparison-calculator",
    "emergency-fund-target-calculator"
  ],
  "hsa-vs-fsa-comparison-calculator": [
    "hdhp-vs-ppo-cost-calculator",
    "job-offer-total-compensation-calculator",
    "effective-compensation-calculator"
  ],
  "severance-runway-calculator": [
    "emergency-fund-target-calculator",
    "job-offer-total-compensation-calculator",
    "parental-leave-runway-calculator"
  ],
  "relocation-package-value-calculator": [
    "job-offer-total-compensation-calculator",
    "effective-compensation-calculator",
    "emergency-fund-target-calculator"
  ],
  "parental-leave-runway-calculator": [
    "emergency-fund-target-calculator",
    "severance-runway-calculator",
    "job-offer-total-compensation-calculator"
  ]
};
