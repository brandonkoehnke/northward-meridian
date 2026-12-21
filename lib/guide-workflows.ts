/** Ordered, bounded workflows; deliberately do not fill these with generic cluster entries. */
export const curatedRelated: Readonly<Record<string, readonly string[]>> = {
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
  ]
};
