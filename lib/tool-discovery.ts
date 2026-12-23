/** Optional curated task lenses. The guide registry owns the full inventory. */
export const homepageToolSlugs: readonly string[] = [
  "csv-import-preflight-checker",
  "exif-gps-privacy-checker",
  "cross-platform-file-name-path-compatibility-checker",
  "text-encoding-line-ending-checker",
  "srt-webvtt-subtitle-preflight-checker",
  "photo-date-checker"
];
export const taskFilters: readonly {id:string;label:string;slugs:readonly string[]}[] = [
  {"id": "foundational-investment", "label": "Compare investment fees, returns and distributions", "slugs": ["investment-fee-impact-calculator", "annualized-investment-return-calculator", "dividend-reinvestment-calculator"]},
  {"id": "foundational-capital-allocation", "label": "Calculate discounted cash flows, allocations and bond values", "slugs": ["net-present-value-payback-calculator", "portfolio-allocation-rebalance-calculator", "fixed-rate-bond-price-yield-calculator"]},
  {"id": "foundational-reference", "label": "Convert units, check dimensions, dates and fuel economy", "slugs": ["engineering-unit-conversion-workbench", "dimensional-analysis-checker", "date-elapsed-time-calculator", "fuel-economy-consumption-converter"]},
  {"id": "foundational-thermal", "label": "Calculate heat energy and conduction", "slugs": ["sensible-latent-heat-calculator", "thermal-resistance-conduction-calculator"]},
  {"id": "foundational-fluid", "label": "Calculate pipe flow, pressure losses and pump power", "slugs": ["reynolds-number-flow-regime-calculator", "bernoulli-pressure-velocity-head-calculator", "pipe-pressure-loss-calculator", "pump-hydraulic-power-calculator"]},
  {"id": "foundational-dc-circuits", "label": "Calculate resistance, capacitance and DC circuit quantities", "slugs": ["ohms-law-power-calculator", "series-parallel-resistance-calculator", "series-parallel-capacitance-calculator", "dc-ac-voltage-drop-calculator", "battery-series-parallel-calculator"]},
  {"id": "foundational-ac-circuits", "label": "Calculate AC power, impedance, voltage drop and waveforms", "slugs": ["ac-single-three-phase-power-calculator", "power-factor-correction-calculator", "dc-ac-voltage-drop-calculator", "series-rlc-impedance-resonance-calculator", "transformer-turns-ratio-calculator", "rms-peak-peak-to-peak-calculator"]},
  {"id": "foundational-mechanics", "label": "Calculate stress, stiffness, load and mechanical section properties", "slugs": ["stress-strain-youngs-modulus-calculator", "beam-deflection-bending-stress-calculator", "area-moment-of-inertia-calculator", "shaft-torsion-calculator", "static-kinetic-friction-calculator", "bolt-preload-torque-estimator", "bearing-l10-life-calculator", "euler-column-buckling-calculator"]},
  {"id": "foundational-rotation", "label": "Calculate shaft power, rotational inertia and energy", "slugs": ["mechanical-power-torque-rpm-calculator", "mass-moment-of-inertia-calculator"]},
  {"id": "foundational-math", "label": "Calculate ratios, geometry and foundational mathematics", "slugs": ["percentage-change-difference-calculator", "ratio-proportion-calculator", "weighted-average-calculator", "linear-bilinear-interpolation-calculator", "significant-figures-rounding-calculator", "triangle-geometry-calculator", "area-volume-surface-area-calculator", "linear-equation-system-solver"]},
  {"id": "foundational-statistics", "label": "Analyze measurements, statistics and process capability", "slugs": ["descriptive-statistics-calculator", "process-capability-cp-cpk-calculator", "confidence-interval-calculator", "sample-size-margin-of-error-calculator", "linear-regression-correlation-calculator", "measurement-uncertainty-propagation-calculator"]},
{
  "id": "saving-investing",
  "label": "Plan savings and compare cash choices",
  "slugs": [
    "retirement-contribution-gap-calculator",
    "opportunity-cost-calculator",
    "time-value-of-money-calculator",
    "savings-goal-calculator",
    "apy-apr-effective-rate-converter",
    "real-return-purchasing-power-calculator",
    "extra-mortgage-payment-vs-invest",
    "zero-percent-financing-vs-cash",
    "early-payment-discount-vs-keep-cash"
  ]
},
{
  "id": "loan-debt",
  "label": "Understand loan payments and debt",
  "slugs": [
    "debt-payoff-strategy-calculator",
    "mortgage-cash-flow-calculator",
    "extra-mortgage-payment-vs-invest",
    "apy-apr-effective-rate-converter",
    "loan-amortization-extra-payment-calculator",
    "auto-loan-refinance-longer-term-cost",
    "extra-principal-to-remove-pmi",
    "credit-card-interest-after-paying-off-balance"
  ]
},
  {
    "id": "file-preflight",
    "label": "Check files before importing or moving them",
    "slugs": [
      "csv-import-preflight-checker",
      "text-encoding-line-ending-checker",
      "cross-platform-file-name-path-compatibility-checker",
      "verify-sha256-checksum",
      "file-too-large-for-fat32",
      "windows-zip-destination-path-too-long",
      "email-attachment-smaller-than-message-size-limit",
      "usb-drive-smaller-than-advertised-capacity-checker",
      "size-on-disk-larger-than-file-size"
    ]
  },
  {
    "id": "photo-media",
    "label": "Check photos and media",
    "slugs": [
      "exif-gps-privacy-checker",
      "photo-date-checker",
      "why-do-my-photos-show-todays-date",
      "photo-print-resolution-crop-planner",
      "srt-webvtt-subtitle-preflight-checker",
      "timelapse-camera-storage-battery-planner",
      "google-takeout-json-files-not-matching-photos"
    ]
  },
  {
    "id": "backup-migration",
    "label": "Check backups or exports",
    "slugs": [
      "compare-two-folders-backup-checker",
      "find-duplicate-files-different-names",
      "verify-sha256-checksum",
      "extract-multiple-google-takeout-zip-files",
      "google-takeout-json-files-not-matching-photos",
      "which-google-takeout-files-can-i-delete",
      "photo-date-checker",
      "zip-extraction-disk-space-needed",
      "windows-zip-destination-path-too-long",
      "cloud-backup-upload-time-calculator",
      "do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive",
      "what-happens-to-files-when-you-cancel-cloud-storage",
      "should-i-buy-a-nas-or-use-cloud-storage"
    ]
  },
  {
    "id": "connectivity",
    "label": "Troubleshoot connections and storage",
    "slugs": [
      "why-is-my-external-ssd-so-slow",
      "usb-c-dock-only-one-monitor",
      "usb-c-monitor-not-working",
      "ethernet-stuck-at-100-mbps",
      "android-phone-charges-but-no-usb-file-transfer",
      "higher-wattage-usb-c-laptop-charger",
      "is-gigabit-internet-worth-it",
      "usb-drive-smaller-than-advertised-capacity-checker"
    ]
  },
  {
    "id": "delivery",
    "label": "Understand a delivery status",
    "slugs": [
      "usps-shipping-label-created-awaiting-item",
      "usps-in-transit-next-facility-arriving-late",
      "usps-shipping-partner-awaiting-item",
      "usps-insufficient-address-no-such-number",
      "usps-awaiting-delivery-scan",
      "usps-no-access-to-delivery-location",
      "usps-delivered-to-agent-no-package",
      "usps-available-for-pickup-no-notice",
      "usps-delivered-to-parcel-locker-no-key",
      "compare-usps-postage-shipping-cost"
    ]
  },
  {
    "id": "job-change",
    "label": "Compare jobs and compensation",
    "slugs": [
      "how-much-raise-changing-jobs-worth-it",
      "compare-commute-costs",
      "how-much-is-working-from-home-worth",
      "leave-job-repay-tuition-reimbursement",
      "sign-on-bonus-repayment-calculator",
      "leave-job-before-rsus-vest",
      "401k-employer-match-vesting-leaving-job",
      "401k-loan-after-leaving-job-offset",
      "401k-direct-indirect-rollover-withholding",
      "401k-max-out-early-miss-employer-match",
      "is-unlimited-pto-better-than-fixed-pto",
      "what-freelance-hourly-rate-equals-my-salary",
      "is-a-professional-certification-worth-it",
      "effective-compensation-calculator",
      "retirement-contribution-gap-calculator"
    ]
  },
  {
    "id": "storage-and-recovery",
    "label": "Plan storage and recovery",
    "slugs": [
      "raid-zfs-usable-capacity-calculator",
      "backup-retention-storage-planner",
      "backup-restore-time-cost-calculator",
      "ssd-endurance-tbw-dwpd-calculator",
      "cloud-storage-cost-per-tb-year"
    ]
  },
  {
    "id": "network-planning",
    "label": "Plan internet and network capacity",
    "slugs": [
      "router-vs-internet-plan-upgrade",
      "internet-data-cap-planner",
      "ipv4-subnet-vlsm-planner",
      "ipv6-prefix-subnet-planner",
      "dns-ttl-cache-expiry-calculator",
      "wifi-link-rate-transfer-time-calculator"
    ]
  },
  {
    "id": "developer-data",
    "label": "Inspect data and estimate API workload",
    "slugs": [
      "text-json-csv-byte-size-inspector",
      "api-pagination-call-time-calculator",
      "ipv4-subnet-vlsm-planner",
      "ipv6-prefix-subnet-planner",
      "dns-ttl-cache-expiry-calculator",
      "software-subscription-seat-utilization"
    ]
  },
  {
    "id": "ai-capacity",
    "label": "Estimate AI infrastructure capacity",
    "slugs": [
      "local-llm-vram-context-calculator",
      "embedding-vector-storage-calculator",
      "inference-throughput-capacity-calculator",
      "pcie-lane-bandwidth-calculator"
    ]
  },
  {
    "id": "display-and-media-capacity",
    "label": "Plan displays and recording storage",
    "slugs": [
      "display-bandwidth-monitor-scaling-calculator",
      "pcie-lane-bandwidth-calculator",
      "video-recording-storage-bitrate-calculator",
      "audio-pcm-storage-calculator"
    ]
  },
  {
    "id": "electronics-reference",
    "label": "Decode components and check circuit assumptions",
    "slugs": [
      "engineering-notation-prefix-parser",
      "digital-logic-level-compatibility-checker",
      "voltage-divider-loading-calculator",
      "rc-time-constant-settling-calculator",
      "capacitor-code-value-decoder",
      "smd-resistor-marking-decoder",
      "inductor-reactance-marking-calculator",
      "resistor-color-code-tolerance-visualizer",
      "led-series-resistor-tolerance-check",
      "can-this-op-amp-work-with-my-supply-voltage",
      "i2c-pull-up-resistor-range-checker"
    ]
  },
  {
    "id": "instrumentation-measurement",
    "label": "Plan measurements and signal scaling",
    "slugs": [
      "adc-resolution-range-calculator",
      "oscilloscope-probe-loading-checker",
      "sampling-aliasing-demonstrator",
      "pt100-pt1000-rtd-temperature-calculator",
      "thermocouple-mv-temperature-calculator",
      "current-loop-compliance-voltage-calculator",
      "analog-signal-scaling-calculator",
      "encoder-ppr-cpr-resolution-calculator",
      "daq-sample-rate-storage-calculator"
    ]
  },
  {
    "id": "technical-data",
    "label": "Inspect register and digital signal representations",
    "slugs": [
      "binary-hex-ieee754-inspector",
      "spi-transfer-time-calculator",
      "modbus-register-float-decoder",
      "uart-baud-rate-clock-tolerance-checker",
      "text-json-csv-byte-size-inspector"
    ]
  },
  {
    "id": "mechanical-reference",
    "label": "Check mechanical dimensions and fits",
    "slugs": [
      "thread-pitch-tpi-converter",
      "tolerance-stackup-calculator",
      "thermal-expansion-fit-calculator",
      "hole-pin-clearance-calculator",
      "machining-speed-feed-converter",
      "drill-point-length-calculator",
      "spring-rate-series-parallel-calculator"
    ]
  },
  {
    "id": "motion-and-drives",
    "label": "Calculate mechanical motion and transmission",
    "slugs": [
      "lead-screw-step-resolution-calculator",
      "compound-gear-ratio-calculator",
      "pulley-belt-speed-calculator",
      "motion-profile-time-distance-calculator",
      "encoder-ppr-cpr-resolution-calculator"
    ]
  },
  {
    "id": "industrial-productivity",
    "label": "Analyze production capacity and measurements",
    "slugs": [
      "cycle-time-throughput-oee-calculator",
      "production-line-bottleneck-calculator",
      "sensor-two-point-calibration-calculator",
      "analog-signal-scaling-calculator"
    ]
  },
  {
    "id": "industrial-energy",
    "label": "Estimate industrial equipment energy costs",
    "slugs": [
      "vfd-energy-savings-payback-calculator",
      "motor-electricity-cost-calculator",
      "compressed-air-volume-cost-calculator",
      "forklift-battery-charging-cost-calculator"
    ]
  },
  {
    "id": "warehouse-planning",
    "label": "Compare warehouse travel and space",
    "slugs": [
      "pallet-container-cube-utilization-calculator",
      "warehouse-travel-distance-savings-calculator",
      "shipping-box-fit-dim-optimizer"
    ]
  },
  {
    "id": "compare-auto-buying-financing",
    "label": "Compare vehicle ownership and financing costs",
    "slugs": [
      "repair-or-replace-car-calculator",
      "lease-vs-buy-car-calculator",
      "new-vs-used-car-cost-calculator",
      "auto-loan-term-comparison-calculator",
      "lease-buyout-vs-return-calculator",
      "cash-vs-finance-car-calculator",
      "car-down-payment-vs-cash-calculator",
      "drop-collision-comprehensive-calculator",
      "auto-loan-refinance-longer-term-cost"
    ]
  },
  {
    "id": "compare-automotive-efficiency",
    "label": "Compare vehicle energy use and tire geometry",
    "slugs": [
      "ev-vs-gas-car-cost-calculator",
      "hybrid-vs-gas-break-even-calculator",
      "tire-diameter-speedometer-error-calculator",
      "highway-speed-fuel-cost-time-savings"
    ]
  },
  {
    "id": "compare-automotive-maintenance",
    "label": "Estimate vehicle maintenance and battery use",
    "slugs": [
      "car-battery-parasitic-drain-calculator",
      "how-much-money-save-changing-your-own-oil"
    ]
  },
  {
    "id": "compare-home-energy",
    "label": "Compare household energy and upgrade costs",
    "slugs": [
      "appliance-running-cost-calculator",
      "refrigerator-replacement-energy-payback",
      "window-replacement-energy-payback",
      "hvac-repair-vs-replace-calculator",
      "heat-pump-vs-gas-furnace-cost",
      "propane-vs-electric-heating-cost",
      "air-sealing-insulation-payback",
      "time-of-use-electricity-rate-plan-comparison"
    ]
  },
  {
    "id": "compare-home-backup",
    "label": "Compare outage energy and backup costs",
    "slugs": [
      "home-battery-vs-generator-calculator",
      "is-a-home-battery-backup-worth-it",
      "is-a-whole-house-generator-worth-it"
    ]
  },
  {
    "id": "compare-household-equipment-energy",
    "label": "Compare household equipment operating costs",
    "slugs": [
      "air-purifier-annual-cost-calculator",
      "resistance-heater-vs-heat-pump-cost",
      "gas-vs-electric-water-heater-cost",
      "induction-vs-gas-cooking-cost",
      "appliance-running-cost-calculator"
    ]
  },
  {
    "id": "plan-home-mortgage-budget",
    "label": "Compare mortgage quotes and housing budgets",
    "slugs": [
      "comfortable-home-affordability-calculator",
      "mortgage-refinance-cost-calculator",
      "mortgage-down-payment-vs-cash-calculator",
      "15-vs-30-year-mortgage-calculator",
      "mortgage-cash-flow-calculator"
    ]
  },
  {
    "id": "plan-household-reserves",
    "label": "Plan cash reserves and compare household costs",
    "slugs": [
      "emergency-fund-target-calculator",
      "emergency-fund-vs-debt-payoff",
      "cd-early-withdrawal-break-even-calculator",
      "home-insurance-deductible-break-even",
      "savings-goal-calculator"
    ]
  },
  {
    "id": "compare-debt-repayment-offers",
    "label": "Compare debt repayment and consolidation quotes",
    "slugs": [
      "debt-consolidation-cost-calculator",
      "balance-transfer-break-even-calculator",
      "debt-payoff-strategy-calculator"
    ]
  },
  {
    "id": "compare-job-offer-leave",
    "label": "Compare job offers and employment transitions",
    "slugs": [
      "job-offer-total-compensation-calculator",
      "severance-runway-calculator",
      "relocation-package-value-calculator",
      "parental-leave-runway-calculator",
      "effective-compensation-calculator"
    ]
  },
  {
    "id": "compare-health-benefit-costs",
    "label": "Compare health plan and account costs",
    "slugs": [
      "hdhp-vs-ppo-cost-calculator",
      "hsa-vs-fsa-comparison-calculator",
      "effective-compensation-calculator"
    ]
  }
];
export function tasksForSlug(slug: string): string[] {
  return taskFilters.filter(task=>task.slugs.includes(slug)).map(task=>task.id);
}
