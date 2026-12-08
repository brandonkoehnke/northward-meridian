export const cases = [
  {
    "slug": "usps-shipping-partner-awaiting-item",
    "defaults": {
      "status": "partner",
      "overdue": "yes",
      "days": "4"
    },
    "fields": {
      "status": {
        "label": "Latest tracking status",
        "select": true
      },
      "overdue": {
        "label": "Promised delivery window passed?",
        "select": true
      },
      "days": {
        "label": "Days since latest scan",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "owner",
        "label": "Reported handoff",
        "expected": "Shipping partner, not confirmed with USPS",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "next",
        "label": "Suggested next step",
        "expected": "Contact seller or shipper now",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "elapsed",
        "label": "Days since scan",
        "expected": 4,
        "fmt": "num",
        "suffix": " days"
      }
    ],
    "changes": [
      {
        "patch": {
          "status": "accepted"
        },
        "key": "next",
        "expected": "Use official USPS help and notify seller"
      },
      {
        "patch": {
          "overdue": "no"
        },
        "key": "next",
        "expected": "Monitor seller estimate and partner tracking"
      },
      {
        "patch": {
          "status": "label"
        },
        "key": "owner",
        "expected": "Physical handoff not established"
      }
    ],
    "invalid": {
      "days": "-1"
    },
    "extra": [
      [
        {
          "status": "partner",
          "overdue": "no"
        },
        "next",
        "Monitor seller estimate and partner tracking"
      ],
      [
        {
          "status": "other"
        },
        "next",
        "Follow the latest official status"
      ]
    ],
    "files": false
  },
  {
    "slug": "mortgage-escrow-shortage-payment-increase",
    "defaults": {
      "pi": "1200",
      "old": "400",
      "annual": "5400",
      "shortage": "1200",
      "months": "12",
      "other": "0",
      "actual": "1750"
    },
    "fields": {
      "pi": {
        "label": "Monthly principal and interest ($)",
        "select": false
      },
      "old": {
        "label": "Previous monthly escrow ($)",
        "select": false
      },
      "annual": {
        "label": "New projected annual escrow disbursements ($)",
        "select": false
      },
      "shortage": {
        "label": "Statement shortage ($)",
        "select": false
      },
      "months": {
        "label": "Stated repayment months",
        "select": false
      },
      "other": {
        "label": "Other ongoing monthly escrow adjustment ($)",
        "select": false
      },
      "actual": {
        "label": "Actual new total payment ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "oldTotal",
        "label": "Previous modeled payment",
        "expected": 1600,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "ongoing",
        "label": "New ongoing escrow",
        "expected": 450,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "change",
        "label": "Ongoing escrow change",
        "expected": 50,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "temp",
        "label": "Temporary shortage repayment",
        "expected": 100,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "total",
        "label": "New modeled payment",
        "expected": 1750,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "after",
        "label": "Payment after shortage, all else unchanged",
        "expected": 1650,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "diff",
        "label": "Actual minus modeled payment",
        "expected": 0,
        "fmt": "money",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "months": "24"
        },
        "key": "temp",
        "expected": 50
      },
      {
        "patch": {
          "annual": "4800"
        },
        "key": "change",
        "expected": 0
      }
    ],
    "invalid": {
      "months": "0"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "cloud-backup-upload-time-calculator",
    "defaults": {
      "bytes": "720000000000",
      "mbps": "100",
      "share": "50",
      "overhead": "20",
      "hours": "8",
      "cap": "0"
    },
    "fields": {
      "bytes": {
        "label": "Total file bytes",
        "select": false
      },
      "mbps": {
        "label": "Measured upload speed (Mbps)",
        "select": false
      },
      "share": {
        "label": "Bandwidth dedicated to backup (%)",
        "select": false
      },
      "overhead": {
        "label": "Extra transmitted bytes (%)",
        "select": false
      },
      "hours": {
        "label": "Backup hours per day",
        "select": false
      },
      "cap": {
        "label": "Service cap (Mbps, 0 = none)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "speed",
        "label": "Modeled wire speed",
        "expected": 50,
        "fmt": "num",
        "suffix": " Mbps"
      },
      {
        "key": "active",
        "label": "Continuous upload time",
        "expected": 38.4,
        "fmt": "num",
        "suffix": " h"
      },
      {
        "key": "days",
        "label": "Equivalent daily upload windows",
        "expected": 4.8,
        "fmt": "num",
        "suffix": " days"
      },
      {
        "key": "windows",
        "label": "Whole daily windows needed",
        "expected": 5,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "daily",
        "label": "Payload per full daily window",
        "expected": 150,
        "fmt": "num",
        "suffix": " GB"
      },
      {
        "key": "slower",
        "label": "Days at 20% lower effective speed",
        "expected": 6,
        "fmt": "num",
        "suffix": " days"
      },
      {
        "key": "faster",
        "label": "Days at 20% higher effective speed",
        "expected": 4,
        "fmt": "num",
        "suffix": " days"
      }
    ],
    "changes": [
      {
        "patch": {
          "cap": "25"
        },
        "key": "active",
        "expected": 76.8
      },
      {
        "patch": {
          "bytes": "0"
        },
        "key": "windows",
        "expected": 0
      }
    ],
    "invalid": {
      "hours": "0"
    },
    "extra": [],
    "files": true
  },
  {
    "slug": "will-furniture-fit-through-doorway",
    "defaults": {
      "a": "80",
      "b": "34",
      "c": "30",
      "w1": "32",
      "h1": "82",
      "w2": "36",
      "h2": "80",
      "margin": "1"
    },
    "fields": {
      "a": {
        "label": "Furniture dimension A (in)",
        "select": false
      },
      "b": {
        "label": "Furniture dimension B (in)",
        "select": false
      },
      "c": {
        "label": "Furniture dimension C (in)",
        "select": false
      },
      "w1": {
        "label": "Opening 1 clear width (in)",
        "select": false
      },
      "h1": {
        "label": "Opening 1 clear height (in)",
        "select": false
      },
      "w2": {
        "label": "Opening 2 clear width (in)",
        "select": false
      },
      "h2": {
        "label": "Opening 2 clear height (in)",
        "select": false
      },
      "margin": {
        "label": "Clearance per edge (in)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "best1",
        "label": "Best extra clearance at opening 1",
        "expected": 0,
        "fmt": "num",
        "suffix": " in"
      },
      {
        "key": "best2",
        "label": "Best extra clearance at opening 2",
        "expected": 4,
        "fmt": "num",
        "suffix": " in"
      },
      {
        "key": "common",
        "label": "Best common remaining clearance",
        "expected": 0,
        "fmt": "num",
        "suffix": " in"
      },
      {
        "key": "count",
        "label": "Common orientation permutations",
        "expected": 1,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "orientation",
        "label": "Best common orientation",
        "expected": "30 in wide / 34 in high / 80 in along travel",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Screening result",
        "expected": "Straight cross-section candidate only",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "w1": "31"
        },
        "key": "status",
        "expected": "No common straight orientation meets allowance"
      },
      {
        "patch": {
          "w1": "32"
        },
        "key": "count",
        "expected": 1
      }
    ],
    "invalid": {
      "margin": "50"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "dehumidifier-replacement-energy-payback",
    "defaults": {
      "mode": "ief",
      "liters": "10",
      "oldIef": "1.5",
      "newIef": "2.5",
      "oldW": "500",
      "oldH": "8",
      "newW": "400",
      "newH": "6",
      "days": "120",
      "rate": "0.25",
      "cost": "240"
    },
    "fields": {
      "mode": {
        "label": "Comparison method",
        "select": true
      },
      "liters": {
        "label": "Liters removed per day",
        "select": false
      },
      "oldIef": {
        "label": "Existing IEF (L/kWh)",
        "select": false
      },
      "newIef": {
        "label": "Candidate IEF (L/kWh)",
        "select": false
      },
      "oldW": {
        "label": "Existing average running watts",
        "select": false
      },
      "oldH": {
        "label": "Existing hours per day",
        "select": false
      },
      "newW": {
        "label": "Candidate average running watts",
        "select": false
      },
      "newH": {
        "label": "Candidate hours per day",
        "select": false
      },
      "days": {
        "label": "Operating days per year",
        "select": false
      },
      "rate": {
        "label": "Electricity rate ($/kWh)",
        "select": false
      },
      "cost": {
        "label": "Net replacement cost ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "old",
        "label": "Existing annual energy",
        "expected": 800,
        "fmt": "num",
        "suffix": " kWh"
      },
      {
        "key": "replacement",
        "label": "Candidate annual energy",
        "expected": 480,
        "fmt": "num",
        "suffix": " kWh"
      },
      {
        "key": "oldCost",
        "label": "Existing annual cost",
        "expected": 200,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "newCost",
        "label": "Candidate annual cost",
        "expected": 120,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "saving",
        "label": "Annual modeled savings",
        "expected": 80,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "low",
        "label": "Savings at 25% lower modeled use",
        "expected": 60,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "high",
        "label": "Savings at 25% higher modeled use",
        "expected": 100,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "payback",
        "label": "Simple payback",
        "expected": 3,
        "fmt": "maybe",
        "suffix": " years"
      }
    ],
    "changes": [
      {
        "patch": {
          "newIef": "1.5"
        },
        "key": "saving",
        "expected": 0
      },
      {
        "patch": {
          "mode": "measured"
        },
        "key": "replacement",
        "expected": 288
      }
    ],
    "invalid": {
      "rate": "-1"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "401k-direct-indirect-rollover-withholding",
    "defaults": {
      "eligible": "eligible",
      "gross": "10000",
      "path": "indirect",
      "actual": "8000",
      "target": "10000",
      "days": "20"
    },
    "fields": {
      "eligible": {
        "label": "Distribution type",
        "select": true
      },
      "gross": {
        "label": "Gross eligible amount ($)",
        "select": false
      },
      "path": {
        "label": "Payment path",
        "select": true
      },
      "actual": {
        "label": "Actual net cash received ($)",
        "select": false
      },
      "target": {
        "label": "Desired rollover amount ($)",
        "select": false
      },
      "days": {
        "label": "Days since receipt (indirect only)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "standard",
        "label": "Modeled standard federal withholding",
        "expected": 2000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "net",
        "label": "Modeled net cash / directly transferred amount",
        "expected": 8000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "withheld",
        "label": "Gross minus actual cash",
        "expected": 2000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "cash",
        "label": "Other cash needed for target rollover",
        "expected": 2000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "notRolled",
        "label": "Gross amount outside intended rollover",
        "expected": 0,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "deadline",
        "label": "Usual rollover timing",
        "expected": "40 days to usual deadline",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Next check",
        "expected": "Confirm eligible deposit and receipt date",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "target": "8000"
        },
        "key": "cash",
        "expected": 0
      },
      {
        "patch": {
          "days": "61"
        },
        "key": "deadline",
        "expected": "Usual 60-day period has elapsed"
      },
      {
        "patch": {
          "path": "direct"
        },
        "key": "standard",
        "expected": 0
      }
    ],
    "invalid": {
      "eligible": "other"
    },
    "extra": [
      [
        {
          "days": "60"
        },
        "deadline",
        "0 days to usual deadline"
      ],
      [
        {
          "days": "61"
        },
        "deadline",
        "Usual 60-day period has elapsed"
      ]
    ],
    "files": false
  },
  {
    "slug": "mortgage-discount-points-break-even",
    "defaults": {
      "principal": "200000",
      "years": "30",
      "rateA": "6",
      "rateB": "5.5",
      "costA": "0",
      "costB": "4000",
      "months": "60"
    },
    "fields": {
      "principal": {
        "label": "Loan amount ($)",
        "select": false
      },
      "years": {
        "label": "Same loan term (years)",
        "select": false
      },
      "rateA": {
        "label": "Quote A note rate (%)",
        "select": false
      },
      "rateB": {
        "label": "Quote B note rate (%)",
        "select": false
      },
      "costA": {
        "label": "Quote A net upfront cost ($)",
        "select": false
      },
      "costB": {
        "label": "Quote B net upfront cost ($)",
        "select": false
      },
      "months": {
        "label": "Common holding period (months)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "paymentA",
        "label": "Quote A monthly principal and interest",
        "expected": 1199.1010503055047,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "paymentB",
        "label": "Quote B monthly principal and interest",
        "expected": 1135.5780026940058,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "monthly",
        "label": "Monthly payment reduction B vs A",
        "expected": 63.52304761149892,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "costDiff",
        "label": "Extra upfront cost B vs A",
        "expected": 4000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "rough",
        "label": "Simple payment-only break-even",
        "expected": 62.96927100323697,
        "fmt": "maybe",
        "suffix": " months"
      },
      {
        "key": "interestA",
        "label": "Interest through exit: A",
        "expected": 58054.77666396941,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "interestB",
        "label": "Interest through exit: B",
        "expected": 53055.887150417075,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "balanceA",
        "label": "Remaining principal: A",
        "expected": 186108.71364563913,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "balanceB",
        "label": "Remaining principal: B",
        "expected": 184921.2069887767,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "net",
        "label": "Cost savings B through common exit",
        "expected": 998.889513552333,
        "fmt": "money",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "months": "0"
        },
        "key": "net",
        "expected": -4000
      },
      {
        "patch": {
          "rateB": "6"
        },
        "key": "monthly",
        "expected": 0
      }
    ],
    "invalid": {
      "months": "361"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "extra-principal-to-remove-pmi",
    "defaults": {
      "type": "covered",
      "original": "300000",
      "balance": "252000",
      "extra": "10000",
      "pmi": "120",
      "current": "yes"
    },
    "fields": {
      "type": {
        "label": "Loan and insurance type",
        "select": true
      },
      "original": {
        "label": "Applicable original home value ($)",
        "select": false
      },
      "balance": {
        "label": "Current principal ($)",
        "select": false
      },
      "extra": {
        "label": "Proposed extra principal ($)",
        "select": false
      },
      "pmi": {
        "label": "Monthly PMI ($)",
        "select": false
      },
      "current": {
        "label": "Current and good payment history?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "threshold",
        "label": "80% request balance threshold",
        "expected": 240000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "scheduled",
        "label": "78% scheduled-balance reference",
        "expected": 234000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "needed",
        "label": "Principal needed from current balance",
        "expected": 12000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "after",
        "label": "Balance after proposed payment",
        "expected": 242000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "ltv",
        "label": "LTV after proposed payment",
        "expected": 80.66666667,
        "fmt": "num",
        "suffix": "%"
      },
      {
        "key": "remaining",
        "label": "Additional principal after proposal",
        "expected": 2000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Screening result",
        "expected": "Above 80% request threshold",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "annual",
        "label": "Twelve months of current PMI",
        "expected": 1440,
        "fmt": "money",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "extra": "12000"
        },
        "key": "status",
        "expected": "Threshold reached; verify all other cancellation conditions"
      },
      {
        "patch": {
          "extra": "12000",
          "current": "no"
        },
        "key": "status",
        "expected": "Threshold reached; payment history condition not confirmed"
      }
    ],
    "invalid": {
      "type": "other"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "wallpaper-pattern-repeat-roll-calculator",
    "defaults": {
      "w1": "144",
      "w2": "120",
      "h": "96",
      "trim": "4",
      "rw": "20.5",
      "rl": "33",
      "repeat": "21",
      "start": "10",
      "spare": "1",
      "price": "50"
    },
    "fields": {
      "w1": {
        "label": "Wall run 1 width (in)",
        "select": false
      },
      "w2": {
        "label": "Wall run 2 width (in)",
        "select": false
      },
      "h": {
        "label": "Maximum wall height (in)",
        "select": false
      },
      "trim": {
        "label": "Combined top/bottom trim per drop (in)",
        "select": false
      },
      "rw": {
        "label": "Physical roll width (in)",
        "select": false
      },
      "rl": {
        "label": "Physical roll length (ft)",
        "select": false
      },
      "repeat": {
        "label": "Straight vertical repeat (in)",
        "select": false
      },
      "start": {
        "label": "Extra start alignment per roll (in)",
        "select": false
      },
      "spare": {
        "label": "Extra whole rolls",
        "select": false
      },
      "price": {
        "label": "Price per physical roll ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "drops",
        "label": "Required full-height strips",
        "expected": 14,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "plain",
        "label": "Unmatched cut length",
        "expected": 100,
        "fmt": "num",
        "suffix": " in"
      },
      {
        "key": "matched",
        "label": "Matched cut length",
        "expected": 105,
        "fmt": "num",
        "suffix": " in"
      },
      {
        "key": "per",
        "label": "Matched drops per physical roll",
        "expected": 3,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "plainPer",
        "label": "Plain drops per roll, no alignment",
        "expected": 3,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "rolls",
        "label": "Matched rolls including spare",
        "expected": 6,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "plainRolls",
        "label": "Plain rolls including spare",
        "expected": 6,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "extra",
        "label": "Extra rolls vs plain scenario",
        "expected": 0,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "cost",
        "label": "Modeled purchase cost",
        "expected": 300,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "unused",
        "label": "Remaining usable length after full drops",
        "expected": 71,
        "fmt": "num",
        "suffix": " in"
      }
    ],
    "changes": [
      {
        "patch": {
          "h": "145"
        },
        "key": "per",
        "expected": 2
      },
      {
        "patch": {
          "start": "0"
        },
        "key": "unused",
        "expected": 81
      }
    ],
    "invalid": {
      "rw": "0"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "led-series-resistor-tolerance-check",
    "defaults": {
      "vsMin": "4.75",
      "vsMax": "5.25",
      "vfMin": "1.8",
      "vfMax": "2.2",
      "r": "220",
      "tol": "5",
      "target": "20",
      "power": "0.125"
    },
    "fields": {
      "vsMin": {
        "label": "Minimum supply voltage (V)",
        "select": false
      },
      "vsMax": {
        "label": "Maximum supply voltage (V)",
        "select": false
      },
      "vfMin": {
        "label": "Minimum total LED forward voltage (V)",
        "select": false
      },
      "vfMax": {
        "label": "Maximum total LED forward voltage (V)",
        "select": false
      },
      "r": {
        "label": "Selected resistor nominal (ohms)",
        "select": false
      },
      "tol": {
        "label": "Resistor tolerance (%)",
        "select": false
      },
      "target": {
        "label": "Desired maximum LED current (mA)",
        "select": false
      },
      "power": {
        "label": "Resistor allowable dissipation (W)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "iMin",
        "label": "Modeled minimum current",
        "expected": 11.038961,
        "fmt": "num",
        "suffix": " mA"
      },
      {
        "key": "iMax",
        "label": "Modeled maximum current",
        "expected": 16.507177,
        "fmt": "num",
        "suffix": " mA"
      },
      {
        "key": "pMax",
        "label": "Worst-case resistor dissipation",
        "expected": 0.05694976,
        "fmt": "prec",
        "suffix": " W"
      },
      {
        "key": "minNom",
        "label": "Minimum nominal resistance for current limit",
        "expected": 181.578947,
        "fmt": "num",
        "suffix": " ohms"
      },
      {
        "key": "util",
        "label": "Allowable resistor power used",
        "expected": 45.55981,
        "fmt": "num",
        "suffix": "%"
      },
      {
        "key": "status",
        "label": "Screening result",
        "expected": "Within entered steady-state bounds only",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "r": "100"
        },
        "key": "status",
        "expected": "Entered current or power limit exceeded"
      },
      {
        "patch": {
          "r": "220"
        },
        "key": "iMax",
        "expected": 16.507177
      }
    ],
    "invalid": {
      "vsMax": "4"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "401k-loan-after-leaving-job-offset",
    "defaults": {
      "scenario": "qualified",
      "amount": "5000",
      "cash": "3000",
      "days": "20",
      "deadline": "2027-04-15",
      "asof": "2027-02-01"
    },
    "fields": {
      "scenario": {
        "label": "Administrator-confirmed loan status",
        "select": true
      },
      "amount": {
        "label": "Outstanding or offset amount ($)",
        "select": false
      },
      "cash": {
        "label": "Other funds available for rollover ($)",
        "select": false
      },
      "days": {
        "label": "Days since ordinary offset distribution",
        "select": false
      },
      "deadline": {
        "label": "Confirmed QPLO rollover due date (YYYY-MM-DD)",
        "select": false
      },
      "asof": {
        "label": "Comparison date (YYYY-MM-DD)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "amount",
        "label": "Outstanding or offset amount",
        "expected": 5000,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "eligible",
        "label": "Rollover classification",
        "expected": "Confirmed eligible offset (your selection)",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "available",
        "label": "Entered cash available toward offset",
        "expected": 3000,
        "fmt": "moneyOrStr",
        "suffix": ""
      },
      {
        "key": "short",
        "label": "Additional cash needed for full replacement",
        "expected": 2000,
        "fmt": "moneyOrStr",
        "suffix": ""
      },
      {
        "key": "deadline",
        "label": "Timing screen",
        "expected": "73 calendar days remaining",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "guidance",
        "label": "Next step",
        "expected": "Confirm deposit acceptance and reporting before deadline",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "scenario": "ordinary"
        },
        "key": "deadline",
        "expected": "40 calendar days remaining"
      },
      {
        "patch": {
          "days": "61",
          "scenario": "ordinary"
        },
        "key": "deadline",
        "expected": "Entered or usual deadline has passed"
      },
      {
        "patch": {
          "scenario": "deemed"
        },
        "key": "eligible",
        "expected": "Not determined"
      }
    ],
    "invalid": {
      "amount": "-1"
    },
    "extra": [
      [
        {
          "scenario": "ordinary",
          "days": "60"
        },
        "deadline",
        "0 calendar days remaining"
      ],
      [
        {
          "scenario": "qualified",
          "asof": "2027-04-16"
        },
        "deadline",
        "Entered or usual deadline has passed"
      ],
      [
        {
          "scenario": "pending"
        },
        "short",
        "Not modeled"
      ]
    ],
    "files": false
  },
  {
    "slug": "ups-watts-va-capacity-check",
    "defaults": {
      "w1": "400",
      "pf1": "0.8",
      "w2": "100",
      "pf2": "0.5",
      "ratingW": "600",
      "ratingVA": "1000",
      "headroom": "20"
    },
    "fields": {
      "w1": {
        "label": "Load group 1 real power (W)",
        "select": false
      },
      "pf1": {
        "label": "Load group 1 power factor",
        "select": false
      },
      "w2": {
        "label": "Load group 2 real power (W)",
        "select": false
      },
      "pf2": {
        "label": "Load group 2 power factor",
        "select": false
      },
      "ratingW": {
        "label": "UPS continuous watt rating",
        "select": false
      },
      "ratingVA": {
        "label": "UPS continuous VA rating",
        "select": false
      },
      "headroom": {
        "label": "Extra capacity desired (%)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "watts",
        "label": "Total real power",
        "expected": 500,
        "fmt": "num",
        "suffix": " W"
      },
      {
        "key": "va",
        "label": "Conservative summed apparent power",
        "expected": 700,
        "fmt": "num",
        "suffix": " VA"
      },
      {
        "key": "requiredW",
        "label": "Watt rating with desired margin",
        "expected": 600,
        "fmt": "num",
        "suffix": " W"
      },
      {
        "key": "requiredVA",
        "label": "VA rating with desired margin",
        "expected": 840,
        "fmt": "num",
        "suffix": " VA"
      },
      {
        "key": "wLoad",
        "label": "Watt rating used",
        "expected": 83.333333,
        "fmt": "num",
        "suffix": "%"
      },
      {
        "key": "vaLoad",
        "label": "VA rating used",
        "expected": 70,
        "fmt": "num",
        "suffix": "%"
      },
      {
        "key": "status",
        "label": "Capacity screen",
        "expected": "Both entered continuous ratings and desired margin met",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "ratingW": "550"
        },
        "key": "status",
        "expected": "Within continuous ratings but below desired margin"
      },
      {
        "patch": {
          "ratingVA": "650"
        },
        "key": "status",
        "expected": "At least one continuous rating exceeded"
      }
    ],
    "invalid": {
      "pf1": "0"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "timelapse-camera-storage-battery-planner",
    "defaults": {
      "hours": "2",
      "interval": "10",
      "fps": "24",
      "mb": "25",
      "gb": "32",
      "wh": "15",
      "watts": "5",
      "exposure": "3"
    },
    "fields": {
      "hours": {
        "label": "Capture window (hours)",
        "select": false
      },
      "interval": {
        "label": "Seconds between shot starts",
        "select": false
      },
      "fps": {
        "label": "Playback frames per second",
        "select": false
      },
      "mb": {
        "label": "Representative file size per shot (MB)",
        "select": false
      },
      "gb": {
        "label": "Usable free card space (GB)",
        "select": false
      },
      "wh": {
        "label": "Usable battery energy (Wh)",
        "select": false
      },
      "watts": {
        "label": "Measured average camera power (W)",
        "select": false
      },
      "exposure": {
        "label": "Exposure plus measured write allowance (s)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "frames",
        "label": "Planned still-image captures",
        "expected": 720,
        "fmt": "num",
        "suffix": ""
      },
      {
        "key": "clip",
        "label": "Approximate finished clip length",
        "expected": 30,
        "fmt": "num",
        "suffix": " s"
      },
      {
        "key": "storage",
        "label": "Estimated image storage",
        "expected": 18,
        "fmt": "num",
        "suffix": " GB"
      },
      {
        "key": "space",
        "label": "Free storage after capture",
        "expected": 14,
        "fmt": "num",
        "suffix": " GB"
      },
      {
        "key": "battery",
        "label": "Estimated energy required",
        "expected": 10,
        "fmt": "num",
        "suffix": " Wh"
      },
      {
        "key": "energy",
        "label": "Remaining usable battery energy",
        "expected": 5,
        "fmt": "num",
        "suffix": " Wh"
      },
      {
        "key": "runtime",
        "label": "Modeled battery time",
        "expected": 3,
        "fmt": "num",
        "suffix": " h"
      },
      {
        "key": "margin",
        "label": "Time margin between captures",
        "expected": 7,
        "fmt": "num",
        "suffix": " s"
      },
      {
        "key": "status",
        "label": "Budget screen",
        "expected": "Entered budgets have room; confirm actual camera limits",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "gb": "17"
        },
        "key": "status",
        "expected": "At least one entered budget is insufficient or has no timing margin"
      },
      {
        "patch": {
          "gb": "32"
        },
        "key": "status",
        "expected": "Entered budgets have room; confirm actual camera limits"
      },
      {
        "patch": {
          "exposure": "10"
        },
        "key": "margin",
        "expected": 0
      }
    ],
    "invalid": {
      "interval": "0"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "water-meter-leak-cost-calculator",
    "defaults": {
      "start": "1000",
      "end": "1004",
      "unit": "gal",
      "hours": "2",
      "usage": "no",
      "water": "5",
      "sewer": "7",
      "billing": "kgal"
    },
    "fields": {
      "start": {
        "label": "Starting meter reading",
        "select": false
      },
      "end": {
        "label": "Ending meter reading",
        "select": false
      },
      "unit": {
        "label": "Meter reading unit",
        "select": true
      },
      "hours": {
        "label": "Elapsed test hours",
        "select": false
      },
      "usage": {
        "label": "Any intentional use during test?",
        "select": true
      },
      "water": {
        "label": "Water rate ($ per billing unit)",
        "select": false
      },
      "sewer": {
        "label": "Sewer rate ($ per billing unit)",
        "select": false
      },
      "billing": {
        "label": "Billing rate unit",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "gal",
        "label": "Water registered during test",
        "expected": 4,
        "fmt": "num",
        "suffix": " gal"
      },
      {
        "key": "flow",
        "label": "Observed average flow",
        "expected": 2,
        "fmt": "num",
        "suffix": " gal/h"
      },
      {
        "key": "day",
        "label": "Projected daily volume",
        "expected": 48,
        "fmt": "num",
        "suffix": " gal"
      },
      {
        "key": "month",
        "label": "Projected 30-day volume",
        "expected": 1440,
        "fmt": "num",
        "suffix": " gal"
      },
      {
        "key": "year",
        "label": "Projected 365-day volume",
        "expected": 17520,
        "fmt": "num",
        "suffix": " gal"
      },
      {
        "key": "monthly",
        "label": "Projected 30-day variable cost",
        "expected": 17.28,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "annual",
        "label": "Projected annual variable cost",
        "expected": 210.24,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Interpretation",
        "expected": "Meter changed during entered no-use period; investigate possible leak",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "usage": "yes"
        },
        "key": "status",
        "expected": "Intentional use may explain the reading; repeat a no-use test"
      },
      {
        "patch": {
          "usage": "no"
        },
        "key": "status",
        "expected": "Meter changed during entered no-use period; investigate possible leak"
      },
      {
        "patch": {
          "end": "1000"
        },
        "key": "flow",
        "expected": 0
      }
    ],
    "invalid": {
      "end": "999"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "credit-card-interest-after-paying-off-balance",
    "defaults": {
      "balance": "2000",
      "apr": "24",
      "basis": "365",
      "days": "15",
      "extra": "2"
    },
    "fields": {
      "balance": {
        "label": "Interest-bearing principal during interval ($)",
        "select": false
      },
      "apr": {
        "label": "Annual percentage rate (%)",
        "select": false
      },
      "basis": {
        "label": "Issuer daily rate divisor",
        "select": true
      },
      "days": {
        "label": "Days from statement close to payment posting",
        "select": false
      },
      "extra": {
        "label": "Posting sensitivity days",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "dailyRate",
        "label": "Daily periodic rate",
        "expected": 0.065753425,
        "fmt": "prec",
        "suffix": "%"
      },
      {
        "key": "daily",
        "label": "Modeled interest per day",
        "expected": 1.31506849,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "estimate",
        "label": "Estimated trailing interest",
        "expected": 19.7260274,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "low",
        "label": "Estimate at fewer posting days",
        "expected": 17.0958904,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "high",
        "label": "Estimate at more posting days",
        "expected": 22.3561644,
        "fmt": "money",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "days": "0"
        },
        "key": "estimate",
        "expected": 0
      },
      {
        "patch": {
          "basis": "360"
        },
        "key": "daily",
        "expected": 1.3333333333333333
      }
    ],
    "invalid": {
      "apr": "-1"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "national-park-annual-pass-cost-comparison",
    "defaults": {
      "pass": "80",
      "a": "35",
      "ar": "0",
      "b": "35",
      "br": "0",
      "c": "30",
      "cr": "0",
      "extras": "20"
    },
    "fields": {
      "pass": {
        "label": "Eligible pass total purchase price ($)",
        "select": false
      },
      "a": {
        "label": "Visit 1 admission without pass ($)",
        "select": false
      },
      "ar": {
        "label": "Visit 1 admission still due with pass ($)",
        "select": false
      },
      "b": {
        "label": "Visit 2 admission without pass ($)",
        "select": false
      },
      "br": {
        "label": "Visit 2 admission still due with pass ($)",
        "select": false
      },
      "c": {
        "label": "Other planned admissions without pass ($)",
        "select": false
      },
      "cr": {
        "label": "Other admissions still due with pass ($)",
        "select": false
      },
      "extras": {
        "label": "Other fees payable either way ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "without",
        "label": "Pay-as-you-go trip total",
        "expected": 120,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "withPass",
        "label": "Pass scenario trip total",
        "expected": 100,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "covered",
        "label": "Admission avoided by pass",
        "expected": 100,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "saving",
        "label": "Modeled savings with pass",
        "expected": 20,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "breakEven",
        "label": "Additional covered admission needed to break even",
        "expected": 0,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Entered cost comparison",
        "expected": "Pass scenario has lower entered cost",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "pass": "250"
        },
        "key": "breakEven",
        "expected": 150
      },
      {
        "patch": {
          "br": "35"
        },
        "key": "covered",
        "expected": 65
      }
    ],
    "invalid": {
      "ar": "36"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "airline-24-hour-cancellation-rule-checker",
    "defaults": {
      "scope": "yes",
      "seller": "direct",
      "path": "paid",
      "booked": "2026-12-08T10:00-05:00",
      "depart": "2026-12-20T09:00-05:00",
      "request": "2026-12-09T09:00-05:00"
    },
    "fields": {
      "scope": {
        "label": "Flight within, to or from the U.S.?",
        "select": true
      },
      "seller": {
        "label": "Who made the reservation?",
        "select": true
      },
      "path": {
        "label": "Reservation type",
        "select": true
      },
      "booked": {
        "label": "Booking timestamp (ISO with offset)",
        "select": false
      },
      "depart": {
        "label": "Scheduled departure timestamp (ISO with offset)",
        "select": false
      },
      "request": {
        "label": "Cancellation request timestamp (ISO with offset)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "advance",
        "label": "Hours from booking to scheduled departure",
        "expected": 287,
        "fmt": "num",
        "suffix": " h"
      },
      {
        "key": "elapsed",
        "label": "Hours from booking to requested cancellation",
        "expected": 23,
        "fmt": "num",
        "suffix": " h"
      },
      {
        "key": "deadline",
        "label": "24-hour reference deadline (UTC)",
        "expected": "2026-12-09T15:00 UTC",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "remaining",
        "label": "Hours remaining before boundary",
        "expected": 1,
        "fmt": "num",
        "suffix": " h"
      },
      {
        "key": "status",
        "label": "Federal-rule screening result",
        "expected": "Within modeled direct-paid cancellation window; request promptly",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "seller": "agent"
        },
        "key": "status",
        "expected": "DOT airline rule does not require third-party agent refund"
      },
      {
        "patch": {
          "seller": "direct"
        },
        "key": "status",
        "expected": "Within modeled direct-paid cancellation window; request promptly"
      },
      {
        "patch": {
          "request": "2026-12-09T10:00-05:00"
        },
        "key": "remaining",
        "expected": 0
      }
    ],
    "invalid": {
      "booked": "2026-12-08T10:00"
    },
    "extra": [
      [
        {
          "depart": "2026-12-15T10:00-05:00"
        },
        "status",
        "Within modeled direct-paid cancellation window; request promptly"
      ],
      [
        {
          "depart": "2026-12-15T09:59-05:00"
        },
        "status",
        "Booked less than seven days before departure"
      ],
      [
        {
          "request": "2026-12-09T15:00Z"
        },
        "status",
        "At or beyond 24-hour boundary; contact airline immediately"
      ],
      [
        {
          "path": "hold"
        },
        "status",
        "Within modeled hold window; verify quoted-price reservation"
      ]
    ],
    "files": false
  },
  {
    "slug": "checked-baggage-vs-shipping-luggage",
    "defaults": {
      "bagOut": "45",
      "bagBack": "45",
      "bagOther": "0",
      "shipOut": "35",
      "shipBack": "35",
      "packing": "10",
      "buffer": "7",
      "eta": "5",
      "reserve": "1"
    },
    "fields": {
      "bagOut": {
        "label": "Outbound checked bag total ($)",
        "select": false
      },
      "bagBack": {
        "label": "Return checked bag total ($)",
        "select": false
      },
      "bagOther": {
        "label": "Other bag-related charges ($)",
        "select": false
      },
      "shipOut": {
        "label": "Outbound carrier quote ($)",
        "select": false
      },
      "shipBack": {
        "label": "Return carrier quote ($)",
        "select": false
      },
      "packing": {
        "label": "Packing, pickup and destination charges ($)",
        "select": false
      },
      "buffer": {
        "label": "Days available before you need bag",
        "select": false
      },
      "eta": {
        "label": "Quoted latest outbound transit days",
        "select": false
      },
      "reserve": {
        "label": "Extra desired timing buffer (days)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "bag",
        "label": "Total checked-bag charges",
        "expected": 90,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "ship",
        "label": "Total shipping and packing charges",
        "expected": 80,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "saving",
        "label": "Modeled savings from shipping",
        "expected": 10,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "shipBudget",
        "label": "All-in shipping break-even budget",
        "expected": 90,
        "fmt": "money",
        "suffix": ""
      },
      {
        "key": "margin",
        "label": "Outbound days beyond requested buffer",
        "expected": 1,
        "fmt": "num",
        "suffix": " days"
      },
      {
        "key": "costStatus",
        "label": "Cost comparison",
        "expected": "Shipping quote is lower",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "timeStatus",
        "label": "Timing comparison",
        "expected": "Outbound quote fits entered timing budget; not a delivery guarantee",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "shipBack": "60"
        },
        "key": "saving",
        "expected": -15
      },
      {
        "patch": {
          "eta": "7"
        },
        "key": "timeStatus",
        "expected": "Outbound shipping misses the entered timing budget"
      }
    ],
    "invalid": {
      "shipOut": "-1"
    },
    "extra": [],
    "files": false
  },
  {
    "slug": "passport-arrival-before-trip-planner",
    "defaults": {
      "start": "2026-12-08",
      "stage": "handoff",
      "asof": "2026-12-08",
      "trip": "2027-02-15",
      "min": "4",
      "max": "6",
      "outMin": "3",
      "outMax": "14",
      "retMin": "3",
      "retMax": "14",
      "buffer": "7"
    },
    "fields": {
      "start": {
        "label": "Application handoff or agency receipt date (YYYY-MM-DD)",
        "select": false
      },
      "stage": {
        "label": "Starting point",
        "select": true
      },
      "asof": {
        "label": "Comparison date (YYYY-MM-DD)",
        "select": false
      },
      "trip": {
        "label": "International travel date (YYYY-MM-DD)",
        "select": false
      },
      "min": {
        "label": "Current lower processing estimate (weeks)",
        "select": false
      },
      "max": {
        "label": "Current upper processing estimate (weeks)",
        "select": false
      },
      "outMin": {
        "label": "Outgoing mailing lower estimate (days)",
        "select": false
      },
      "outMax": {
        "label": "Outgoing mailing upper estimate (days)",
        "select": false
      },
      "retMin": {
        "label": "Return mailing lower estimate (days)",
        "select": false
      },
      "retMax": {
        "label": "Return mailing upper estimate (days)",
        "select": false
      },
      "buffer": {
        "label": "Desired arrival buffer before travel (days)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "early",
        "label": "Illustrative early arrival",
        "expected": "2027-01-11",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "late",
        "label": "Illustrative later arrival",
        "expected": "2027-02-16",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "target",
        "label": "Desired arrival by",
        "expected": "2027-02-08",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "bufferDays",
        "label": "Travel buffer at later modeled arrival",
        "expected": -1,
        "fmt": "num",
        "suffix": " days"
      },
      {
        "key": "daysToTrip",
        "label": "Calendar days to travel",
        "expected": 69,
        "fmt": "num",
        "suffix": " days"
      },
      {
        "key": "status",
        "label": "Timing screen",
        "expected": "Modeled range or buffer conflicts with travel; review options",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "stage": "receipt"
        },
        "key": "late",
        "expected": "2027-02-02"
      },
      {
        "patch": {
          "asof": "2027-02-01"
        },
        "key": "status",
        "expected": "Review official urgent-travel appointment guidance now"
      }
    ],
    "invalid": {
      "trip": "2026-02-30"
    },
    "extra": [
      [
        {
          "trip": "2026-12-22"
        },
        "status",
        "Review official urgent-travel appointment guidance now"
      ],
      [
        {
          "trip": "2027-03-01"
        },
        "status",
        "Entered range fits desired buffer; not a guarantee"
      ]
    ],
    "files": false
  },
  {
    "slug": "power-bank-wh-airplane-carry-on-checker",
    "defaults": {
      "method": "mah",
      "wh": "74",
      "voltage": "3.7",
      "mah": "20000",
      "quantity": "1",
      "bag": "carry",
      "condition": "ok"
    },
    "fields": {
      "method": {
        "label": "Battery label method",
        "select": true
      },
      "wh": {
        "label": "Printed rated Wh (Wh)",
        "select": false
      },
      "voltage": {
        "label": "Nominal battery voltage (V)",
        "select": false
      },
      "mah": {
        "label": "Battery capacity (mAh)",
        "select": false
      },
      "quantity": {
        "label": "Number of identical spare power banks",
        "select": false
      },
      "bag": {
        "label": "Intended baggage",
        "select": true
      },
      "condition": {
        "label": "Condition and label verified?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "rating",
        "label": "Calculated or printed rating per battery",
        "expected": 74,
        "fmt": "prec8",
        "suffix": " Wh"
      },
      {
        "key": "category",
        "label": "FAA basic rating category",
        "expected": "Up to 100 Wh per battery",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "status",
        "label": "Screening result",
        "expected": "Within FAA basic Wh category only; verify airline limits",
        "fmt": "str",
        "suffix": ""
      },
      {
        "key": "bag",
        "label": "Spare power bank handling",
        "expected": "Carry-on only; protect from damage and short circuit",
        "fmt": "str",
        "suffix": ""
      }
    ],
    "changes": [
      {
        "patch": {
          "bag": "checked"
        },
        "key": "status",
        "expected": "Power banks are carry-on only; do not check"
      },
      {
        "patch": {
          "mah": "40000"
        },
        "key": "status",
        "expected": "Airline approval required; confirm stricter carrier rules"
      },
      {
        "patch": {
          "mah": "40000",
          "quantity": "3"
        },
        "key": "status",
        "expected": "Exceeds FAA two-spare limit for larger batteries"
      }
    ],
    "invalid": {
      "quantity": "0"
    },
    "extra": [
      [
        {
          "method": "wh",
          "wh": "100"
        },
        "category",
        "Up to 100 Wh per battery"
      ],
      [
        {
          "method": "wh",
          "wh": "100.000001"
        },
        "category",
        "Over 100 through 160 Wh per battery"
      ],
      [
        {
          "method": "wh",
          "wh": "160"
        },
        "category",
        "Over 100 through 160 Wh per battery"
      ],
      [
        {
          "method": "wh",
          "wh": "160.000001"
        },
        "category",
        "Over 160 Wh per battery"
      ],
      [
        {
          "condition": "unsafe"
        },
        "status",
        "Do not pack; verify condition and carrier guidance"
      ],
      [
        {
          "method": "wh",
          "wh": "100.000001"
        },
        "rating",
        100.000001
      ]
    ],
    "files": false
  }
];
