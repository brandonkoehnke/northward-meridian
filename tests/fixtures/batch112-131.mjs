export const cases = [
  {
    "slug": "usps-in-transit-next-facility-arriving-late",
    "locale": "en",
    "defaults": {
      "status": "late",
      "days": "4",
      "due": "past",
      "standard": "unknown",
      "research": "no"
    },
    "fields": {
      "status": {
        "label": "Latest USPS status",
        "select": true
      },
      "days": {
        "label": "Days since last confirmed USPS facility scan",
        "select": false
      },
      "due": {
        "label": "Expected delivery window",
        "select": true
      },
      "standard": {
        "label": "Mail-class service window",
        "select": true
      },
      "research": {
        "label": "Official tracking offers an investigation step?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "state",
        "label": "Tracking interpretation",
        "expected": "USPS network movement reported",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "next",
        "label": "Suggested next step",
        "expected": "Contact USPS and the sender about the delay",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "days",
        "label": "Days since physical scan",
        "expected": 4,
        "suffix": " days",
        "fmt": "num"
      }
    ],
    "changes": [
      {
        "patch": {
          "research": "yes"
        },
        "key": "next",
        "expected": "Follow the official tracking investigation step"
      },
      {
        "patch": {
          "status": "partner"
        },
        "key": "next",
        "expected": "Ask the shipper about handoff"
      },
      {
        "patch": {
          "due": "within",
          "standard": "within"
        },
        "key": "next",
        "expected": "Monitor tracking and keep the delivery estimate"
      }
    ],
    "invalid": {
      "days": "-1"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": "usps-en-transito-llegando-tarde"
  },
  {
    "slug": "usps-shipping-label-created-awaiting-item",
    "locale": "en",
    "defaults": {
      "status": "label",
      "ship": "past",
      "delivery": "within",
      "proof": "no",
      "days": "3"
    },
    "fields": {
      "status": {
        "label": "Latest tracking event",
        "select": true
      },
      "ship": {
        "label": "Promised ship-by date",
        "select": true
      },
      "delivery": {
        "label": "Promised delivery window",
        "select": true
      },
      "proof": {
        "label": "Seller provided separate handoff evidence?",
        "select": true
      },
      "days": {
        "label": "Calendar days since label creation",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "state",
        "label": "Reported handoff",
        "expected": "Label exists; USPS acceptance not confirmed",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "next",
        "label": "Suggested next step",
        "expected": "Ask seller to confirm handoff and ship-by promise",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "days",
        "label": "Days since label creation",
        "expected": 3,
        "suffix": " days",
        "fmt": "num"
      }
    ],
    "changes": [
      {
        "patch": {
          "ship": "within"
        },
        "key": "next",
        "expected": "Monitor seller handling window"
      },
      {
        "patch": {
          "delivery": "past"
        },
        "key": "next",
        "expected": "Contact seller about missed delivery promise"
      },
      {
        "patch": {
          "status": "accepted"
        },
        "key": "state",
        "expected": "USPS possession reported"
      }
    ],
    "invalid": {
      "days": "-1"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "basic-economy-vs-main-cabin-real-cost",
    "locale": "en",
    "defaults": {
      "people": "2",
      "basic": "180",
      "main": "230",
      "basicFees": "120",
      "mainFees": "40",
      "basicLoss": "300",
      "mainLoss": "0",
      "chance": "10"
    },
    "fields": {
      "people": {
        "label": "Travelers",
        "select": false
      },
      "basic": {
        "label": "Basic fare per traveler, entire itinerary ($)",
        "select": false
      },
      "main": {
        "label": "Main cabin fare per traveler, entire itinerary ($)",
        "select": false
      },
      "basicFees": {
        "label": "Basic total bags, seats and other required extras ($)",
        "select": false
      },
      "mainFees": {
        "label": "Main total bags, seats and other required extras ($)",
        "select": false
      },
      "basicLoss": {
        "label": "Additional household loss if plans change under basic ($)",
        "select": false
      },
      "mainLoss": {
        "label": "Additional household loss if plans change under main ($)",
        "select": false
      },
      "chance": {
        "label": "Illustrative chance plans change (%)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "basicTotal",
        "label": "Basic planned trip cost",
        "expected": 480,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "mainTotal",
        "label": "Main planned trip cost",
        "expected": 500,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "premium",
        "label": "Main cabin premium before change risk",
        "expected": 20,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "basicExpected",
        "label": "Basic modeled expected cost",
        "expected": 510,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "mainExpected",
        "label": "Main modeled expected cost",
        "expected": 500,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "threshold",
        "label": "Change-probability crossover",
        "expected": 6.6666666667,
        "suffix": "%",
        "fmt": "prec"
      },
      {
        "key": "status",
        "label": "Lower modeled expected cost",
        "expected": "Main cabin",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "chance": "0"
        },
        "key": "status",
        "expected": "Basic economy"
      },
      {
        "patch": {
          "basicFees": "140"
        },
        "key": "premium",
        "expected": 0
      },
      {
        "patch": {
          "chance": "100"
        },
        "key": "basicExpected",
        "expected": 780
      }
    ],
    "invalid": {
      "people": "0"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "winter-tires-second-set-cost-comparison",
    "locale": "en",
    "defaults": {
      "miles": "12000",
      "winter": "40",
      "allCost": "800",
      "allLife": "50000",
      "allAge": "6",
      "winterCost": "700",
      "winterLife": "40000",
      "winterAge": "6",
      "wheels": "600",
      "swaps": "150",
      "years": "5"
    },
    "fields": {
      "miles": {
        "label": "Annual miles",
        "select": false
      },
      "winter": {
        "label": "Share driven on winter set (%)",
        "select": false
      },
      "allCost": {
        "label": "Replacement all-season set installed ($)",
        "select": false
      },
      "allLife": {
        "label": "All-season set modeled mileage life",
        "select": false
      },
      "allAge": {
        "label": "All-season modeled calendar life (years)",
        "select": false
      },
      "winterCost": {
        "label": "Replacement winter set installed ($)",
        "select": false
      },
      "winterLife": {
        "label": "Winter set modeled mileage life",
        "select": false
      },
      "winterAge": {
        "label": "Winter set modeled calendar life (years)",
        "select": false
      },
      "wheels": {
        "label": "Additional wheels and sensors, one-time ($)",
        "select": false
      },
      "swaps": {
        "label": "Annual swaps and storage ($)",
        "select": false
      },
      "years": {
        "label": "Ownership comparison years",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "one",
        "label": "Single-set modeled consumption cost",
        "expected": 960,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "twoWear",
        "label": "Two sets modeled consumption cost",
        "expected": 1250,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "two",
        "label": "Two-set modeled total cost",
        "expected": 2600,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "extra",
        "label": "Additional modeled cost",
        "expected": 1640,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "annual",
        "label": "Additional modeled annual cost",
        "expected": 328,
        "suffix": "",
        "fmt": "money"
      }
    ],
    "changes": [
      {
        "patch": {
          "wheels": "0"
        },
        "key": "extra",
        "expected": 1040
      },
      {
        "patch": {
          "swaps": "0"
        },
        "key": "two",
        "expected": 1850
      },
      {
        "patch": {
          "years": "1"
        },
        "key": "one",
        "expected": 192
      }
    ],
    "invalid": {
      "allLife": "0"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "window-ac-vs-portable-ac-running-cost",
    "locale": "en",
    "defaults": {
      "winW": "650",
      "portW": "1000",
      "winHours": "600",
      "portHours": "800",
      "rate": "0.2",
      "winPrice": "350",
      "portPrice": "500",
      "years": "5",
      "fit": "yes"
    },
    "fields": {
      "winW": {
        "label": "Window AC average running input (W)",
        "select": false
      },
      "portW": {
        "label": "Portable AC average running input (W)",
        "select": false
      },
      "winHours": {
        "label": "Window AC annual operating hours",
        "select": false
      },
      "portHours": {
        "label": "Portable AC annual operating hours",
        "select": false
      },
      "rate": {
        "label": "Electricity price ($/kWh)",
        "select": false
      },
      "winPrice": {
        "label": "Window AC installed price ($)",
        "select": false
      },
      "portPrice": {
        "label": "Portable AC installed price ($)",
        "select": false
      },
      "years": {
        "label": "Comparison years",
        "select": false
      },
      "fit": {
        "label": "Both options can meet cooling and installation needs?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "winKwh",
        "label": "Window annual energy",
        "expected": 390,
        "suffix": " kWh",
        "fmt": "num"
      },
      {
        "key": "portKwh",
        "label": "Portable annual energy",
        "expected": 800,
        "suffix": " kWh",
        "fmt": "num"
      },
      {
        "key": "winTotal",
        "label": "Window horizon cost",
        "expected": 740,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "portTotal",
        "label": "Portable horizon cost",
        "expected": 1300,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "diff",
        "label": "Portable cost minus window cost",
        "expected": 560,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "status",
        "label": "Comparison scope",
        "expected": "Cost comparison only; both options entered as suitable",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "fit": "no"
        },
        "key": "status",
        "expected": "Verify cooling and installation suitability before comparing costs"
      },
      {
        "patch": {
          "rate": "0"
        },
        "key": "diff",
        "expected": 150
      },
      {
        "patch": {
          "portHours": "390"
        },
        "key": "portKwh",
        "expected": 390
      }
    ],
    "invalid": {
      "winHours": "8761"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "rental-car-toll-plan-worth-it",
    "locale": "en",
    "defaults": {
      "rentalDays": "5",
      "tollDays": "2",
      "unlimited": "12",
      "includedExtra": "0",
      "useFee": "5",
      "mode": "use",
      "cap": "20",
      "tolls": "18",
      "personal": "16",
      "allowed": "yes"
    },
    "fields": {
      "rentalDays": {
        "label": "Charged rental days",
        "select": false
      },
      "tollDays": {
        "label": "Expected days with toll use",
        "select": false
      },
      "unlimited": {
        "label": "Inclusive plan charge per rental day ($)",
        "select": false
      },
      "includedExtra": {
        "label": "Tolls or fees not included in inclusive plan ($)",
        "select": false
      },
      "useFee": {
        "label": "Pay-per-use service fee per chargeable day ($)",
        "select": false
      },
      "mode": {
        "label": "Service fee charged on",
        "select": true
      },
      "cap": {
        "label": "Maximum total service fee ($; 0 = no cap)",
        "select": false
      },
      "tolls": {
        "label": "Expected actual tolls with rental service ($)",
        "select": false
      },
      "personal": {
        "label": "Expected tolls plus fees with own payment ($)",
        "select": false
      },
      "allowed": {
        "label": "Own payment authorized and compatible?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "inclusive",
        "label": "Inclusive plan total",
        "expected": 60,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "usage",
        "label": "Pay-per-use total",
        "expected": 28,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "service",
        "label": "Pay-per-use service fees",
        "expected": 10,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "personalCost",
        "label": "Entered own payment total",
        "expected": 16,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "status",
        "label": "Lowest modeled authorized option",
        "expected": "Own payment",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "allowed": "unknown"
        },
        "key": "status",
        "expected": "Pay per use"
      },
      {
        "patch": {
          "mode": "all"
        },
        "key": "service",
        "expected": 20
      },
      {
        "patch": {
          "tollDays": "0",
          "tolls": "0"
        },
        "key": "usage",
        "expected": 0
      }
    ],
    "invalid": {
      "tollDays": "6"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "prepay-lease-miles-vs-overage",
    "locale": "en",
    "defaults": {
      "allowedMiles": "36000",
      "current": "30000",
      "months": "8",
      "monthly": "1000",
      "prepaid": "3000",
      "preRate": "0.15",
      "overRate": "0.25",
      "refund": "0",
      "buy": "no"
    },
    "fields": {
      "allowedMiles": {
        "label": "Total contracted miles",
        "select": false
      },
      "current": {
        "label": "Miles already driven under lease",
        "select": false
      },
      "months": {
        "label": "Months remaining",
        "select": false
      },
      "monthly": {
        "label": "Expected monthly miles",
        "select": false
      },
      "prepaid": {
        "label": "Proposed prepaid extra miles",
        "select": false
      },
      "preRate": {
        "label": "Prepaid price per mile ($)",
        "select": false
      },
      "overRate": {
        "label": "Lease-end overage rate ($/mile)",
        "select": false
      },
      "refund": {
        "label": "Confirmed refund per unused prepaid mile ($)",
        "select": false
      },
      "buy": {
        "label": "Lease-end mileage charge waived by confirmed buyout terms?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "projected",
        "label": "Projected final miles",
        "expected": 38000,
        "suffix": " mi",
        "fmt": "num"
      },
      {
        "key": "excess",
        "label": "Projected excess miles",
        "expected": 2000,
        "suffix": " mi",
        "fmt": "num"
      },
      {
        "key": "later",
        "label": "Pay later",
        "expected": 500,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "pre",
        "label": "Prepay and settle remaining charges",
        "expected": 450,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "saving",
        "label": "Prepay modeled savings",
        "expected": 50,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "threshold",
        "label": "Minimum whole excess miles for strictly lower prepay cost",
        "expected": 1801,
        "suffix": " mi",
        "fmt": "num"
      }
    ],
    "changes": [
      {
        "patch": {
          "buy": "yes"
        },
        "key": "later",
        "expected": 0
      },
      {
        "patch": {
          "monthly": "750"
        },
        "key": "saving",
        "expected": -450
      },
      {
        "patch": {
          "refund": "0.15"
        },
        "key": "threshold",
        "expected": 1
      }
    ],
    "invalid": {
      "refund": "0.16"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "phone-trade-in-vs-private-sale",
    "locale": "en",
    "defaults": {
      "trade": "450",
      "sale": "600",
      "fee": "10",
      "fixed": "25",
      "hours": "2",
      "timeValue": "20",
      "failChance": "20",
      "fallback": "350"
    },
    "fields": {
      "trade": {
        "label": "Confirmed trade-in cash or usable credit ($)",
        "select": false
      },
      "sale": {
        "label": "Expected private-sale gross price ($)",
        "select": false
      },
      "fee": {
        "label": "Marketplace/payment fee (%)",
        "select": false
      },
      "fixed": {
        "label": "Shipping, packaging and other sale fees ($)",
        "select": false
      },
      "hours": {
        "label": "Extra time to sell (hours)",
        "select": false
      },
      "timeValue": {
        "label": "Optional value of time ($/hour)",
        "select": false
      },
      "failChance": {
        "label": "Illustrative chance sale fails (%)",
        "select": false
      },
      "fallback": {
        "label": "Net proceeds if sale fails, after extra expenses ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "net",
        "label": "Successful sale net cash",
        "expected": 515,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "weighted",
        "label": "Modeled expected cash proceeds",
        "expected": 482,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "adjusted",
        "label": "Expected proceeds after time value",
        "expected": 442,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "delta",
        "label": "Expected advantage over trade-in after time",
        "expected": -8,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "status",
        "label": "Modeled result",
        "expected": "Trade-in has higher modeled value",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "failChance": "0"
        },
        "key": "delta",
        "expected": 25
      },
      {
        "patch": {
          "timeValue": "0"
        },
        "key": "delta",
        "expected": 32
      },
      {
        "patch": {
          "fee": "0"
        },
        "key": "net",
        "expected": 575
      }
    ],
    "invalid": {
      "fee": "101"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "i2c-pull-up-resistor-range-checker",
    "locale": "en",
    "defaults": {
      "v": "3.3",
      "vol": "0.4",
      "sink": "3",
      "cap": "200",
      "rise": "300",
      "r1": "2200",
      "tol1": "5",
      "r2": "4700",
      "tol2": "5"
    },
    "fields": {
      "v": {
        "label": "Maximum pull-up supply voltage (V)",
        "select": false
      },
      "vol": {
        "label": "Specified maximum low-level voltage VOL (V)",
        "select": false
      },
      "sink": {
        "label": "Guaranteed sink current at VOL (mA)",
        "select": false
      },
      "cap": {
        "label": "Maximum bus capacitance (pF)",
        "select": false
      },
      "rise": {
        "label": "Maximum 30–70% rise time (ns)",
        "select": false
      },
      "r1": {
        "label": "First nominal pull-up (ohms)",
        "select": false
      },
      "tol1": {
        "label": "First resistor tolerance (%)",
        "select": false
      },
      "r2": {
        "label": "Existing parallel module pull-up (ohms; 0 = none)",
        "select": false
      },
      "tol2": {
        "label": "Module resistor tolerance (%)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "min",
        "label": "Minimum effective pull-up",
        "expected": 966.6666667,
        "suffix": " Ω",
        "fmt": "num"
      },
      {
        "key": "max",
        "label": "Maximum effective pull-up",
        "expected": 1770.3292812,
        "suffix": " Ω",
        "fmt": "num"
      },
      {
        "key": "nom",
        "label": "Nominal equivalent resistance",
        "expected": 1498.5507246,
        "suffix": " Ω",
        "fmt": "num"
      },
      {
        "key": "low",
        "label": "Lowest equivalent resistance",
        "expected": 1423.6231884,
        "suffix": " Ω",
        "fmt": "num"
      },
      {
        "key": "high",
        "label": "Highest equivalent resistance",
        "expected": 1573.4782609,
        "suffix": " Ω",
        "fmt": "num"
      },
      {
        "key": "riseWorst",
        "label": "Worst-case modeled rise time",
        "expected": 266.64162608695653,
        "suffix": " ns",
        "fmt": "num"
      },
      {
        "key": "sinkWorst",
        "label": "Worst modeled current at VOL",
        "expected": 2.03705588923954,
        "suffix": " mA",
        "fmt": "prec"
      },
      {
        "key": "status",
        "label": "Tolerance screen",
        "expected": "Entered tolerance interval within modeled limits",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "cap": "1000"
        },
        "key": "status",
        "expected": "No feasible effective resistance interval"
      },
      {
        "patch": {
          "r2": "0"
        },
        "key": "status",
        "expected": "At least one entered tolerance limit exceeds the modeled window"
      },
      {
        "patch": {
          "r1": "1000",
          "r2": "1000"
        },
        "key": "status",
        "expected": "At least one entered tolerance limit exceeds the modeled window"
      }
    ],
    "invalid": {
      "vol": "3.3"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "compare-college-financial-aid-offers",
    "locale": "en",
    "defaults": {
      "costA": "40000",
      "giftA": "20000",
      "renewA": "15000",
      "workA": "2000",
      "loanA": "5500",
      "costB": "34000",
      "giftB": "14000",
      "renewB": "14000",
      "workB": "0",
      "loanB": "5500",
      "years": "4",
      "growth": "0"
    },
    "fields": {
      "costA": {
        "label": "School A all-in annual attendance cost ($)",
        "select": false
      },
      "giftA": {
        "label": "School A first-year grants/scholarships ($)",
        "select": false
      },
      "renewA": {
        "label": "School A annual gift aid after first year ($)",
        "select": false
      },
      "workA": {
        "label": "School A offered work-study ($)",
        "select": false
      },
      "loanA": {
        "label": "School A offered first-year loans ($)",
        "select": false
      },
      "costB": {
        "label": "School B all-in annual attendance cost ($)",
        "select": false
      },
      "giftB": {
        "label": "School B first-year grants/scholarships ($)",
        "select": false
      },
      "renewB": {
        "label": "School B annual gift aid after first year ($)",
        "select": false
      },
      "workB": {
        "label": "School B offered work-study ($)",
        "select": false
      },
      "loanB": {
        "label": "School B offered first-year loans ($)",
        "select": false
      },
      "years": {
        "label": "Years of attendance",
        "select": false
      },
      "growth": {
        "label": "Illustrative annual cost increase (%)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "netA",
        "label": "School A first-year net price",
        "expected": 20000,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "netB",
        "label": "School B first-year net price",
        "expected": 20000,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "gapA",
        "label": "A first-year gap after listed loans (before work)",
        "expected": 14500,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "gapB",
        "label": "B first-year gap after listed loans (before work)",
        "expected": 14500,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "workA",
        "label": "A offered work-study (not guaranteed)",
        "expected": 2000,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "workB",
        "label": "B offered work-study (not guaranteed)",
        "expected": 0,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "totalA",
        "label": "A modeled total net price",
        "expected": 95000,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "totalB",
        "label": "B modeled total net price",
        "expected": 80000,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "diff",
        "label": "A minus B modeled net price",
        "expected": 15000,
        "suffix": "",
        "fmt": "money"
      }
    ],
    "changes": [
      {
        "patch": {
          "renewA": "20000"
        },
        "key": "diff",
        "expected": 0
      },
      {
        "patch": {
          "years": "1"
        },
        "key": "totalA",
        "expected": 20000
      },
      {
        "patch": {
          "growth": "5",
          "years": "2"
        },
        "key": "totalA",
        "expected": 47000
      }
    ],
    "invalid": {
      "giftA": "40001"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "uart-baud-rate-clock-tolerance-checker",
    "locale": "en",
    "defaults": {
      "txClock": "16000000",
      "txOver": "16",
      "txDiv": "104",
      "txTol": "0.5",
      "rxClock": "16000000",
      "rxOver": "16",
      "rxDiv": "104",
      "rxTol": "0.5",
      "bits": "9.5",
      "slow": "2",
      "fast": "2"
    },
    "fields": {
      "txClock": {
        "label": "Transmitter UART peripheral clock (Hz)",
        "select": false
      },
      "txOver": {
        "label": "Transmitter oversampling factor",
        "select": false
      },
      "txDiv": {
        "label": "Transmitter effective divisor (not register)",
        "select": false
      },
      "txTol": {
        "label": "Transmitter clock tolerance (±%)",
        "select": false
      },
      "rxClock": {
        "label": "Receiver UART peripheral clock (Hz)",
        "select": false
      },
      "rxOver": {
        "label": "Receiver oversampling factor",
        "select": false
      },
      "rxDiv": {
        "label": "Receiver effective divisor (not register)",
        "select": false
      },
      "rxTol": {
        "label": "Receiver clock tolerance (±%)",
        "select": false
      },
      "bits": {
        "label": "Bit intervals from start to checked sample",
        "select": false
      },
      "slow": {
        "label": "Receiver allowed slower transmitter mismatch (%)",
        "select": false
      },
      "fast": {
        "label": "Receiver allowed faster transmitter mismatch (%)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "tx",
        "label": "Nominal TX baud",
        "expected": 9615.3846154,
        "suffix": " baud",
        "fmt": "num"
      },
      {
        "key": "rx",
        "label": "Nominal RX baud",
        "expected": 9615.3846154,
        "suffix": " baud",
        "fmt": "num"
      },
      {
        "key": "nom",
        "label": "Nominal TX/RX mismatch",
        "expected": 0,
        "suffix": "%",
        "fmt": "prec"
      },
      {
        "key": "low",
        "label": "Worst slower TX mismatch",
        "expected": -0.9950248756,
        "suffix": "%",
        "fmt": "prec"
      },
      {
        "key": "high",
        "label": "Worst faster TX mismatch",
        "expected": 1.0050251256,
        "suffix": "%",
        "fmt": "prec"
      },
      {
        "key": "drift",
        "label": "Maximum idealized drift at sample",
        "expected": 0.0954773869,
        "suffix": " bit",
        "fmt": "prec"
      },
      {
        "key": "status",
        "label": "Directional tolerance screen",
        "expected": "Within entered receiver mismatch limits",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "txTol": "0",
          "rxTol": "0"
        },
        "key": "high",
        "expected": 0
      },
      {
        "patch": {
          "rxTol": "3"
        },
        "key": "status",
        "expected": "Outside at least one entered receiver mismatch limit"
      },
      {
        "patch": {
          "txDiv": "52"
        },
        "key": "nom",
        "expected": 100
      }
    ],
    "invalid": {
      "txDiv": "0"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "college-meal-plan-cost-per-meal",
    "locale": "en",
    "defaults": {
      "price": "2400",
      "weeks": "16",
      "present": "14",
      "type": "weekly",
      "swipes": "12",
      "meals": "10",
      "dining": "300",
      "redeemed": "250",
      "alt": "12",
      "extra": "250"
    },
    "fields": {
      "price": {
        "label": "Plan price for term ($)",
        "select": false
      },
      "weeks": {
        "label": "Weeks in plan term",
        "select": false
      },
      "present": {
        "label": "Weeks actually on campus",
        "select": false
      },
      "type": {
        "label": "Swipe allowance resets",
        "select": true
      },
      "swipes": {
        "label": "Swipes per reset period",
        "select": false
      },
      "meals": {
        "label": "Desired campus meals per present week",
        "select": false
      },
      "dining": {
        "label": "Dining dollars included ($)",
        "select": false
      },
      "redeemed": {
        "label": "Dining dollars realistically used ($)",
        "select": false
      },
      "alt": {
        "label": "Cost per equivalent meal without plan ($)",
        "select": false
      },
      "extra": {
        "label": "Other equivalent dining-dollar purchases without plan ($)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "available",
        "label": "Total included swipe allowance",
        "expected": 192,
        "suffix": " meals",
        "fmt": "num"
      },
      {
        "key": "used",
        "label": "Modeled swipes used",
        "expected": 140,
        "suffix": " meals",
        "fmt": "num"
      },
      {
        "key": "unused",
        "label": "Modeled swipes unused",
        "expected": 52,
        "suffix": " meals",
        "fmt": "num"
      },
      {
        "key": "per",
        "label": "Net plan cost per used swipe",
        "expected": 15.357142857,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "withPlan",
        "label": "Total modeled food cost with plan",
        "expected": 2400,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "without",
        "label": "Comparable no-plan food cost",
        "expected": 1930,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "diff",
        "label": "Plan cost minus no-plan cost",
        "expected": 470,
        "suffix": "",
        "fmt": "money"
      }
    ],
    "changes": [
      {
        "patch": {
          "present": "0"
        },
        "key": "per",
        "expected": "No used swipes"
      },
      {
        "patch": {
          "type": "term",
          "swipes": "100"
        },
        "key": "used",
        "expected": 100
      },
      {
        "patch": {
          "alt": "20"
        },
        "key": "diff",
        "expected": -650
      }
    ],
    "invalid": {
      "present": "17"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "rent-vs-buy-camera-gear",
    "locale": "en",
    "defaults": {
      "rental": "120",
      "rentalExtras": "40",
      "buy": "1000",
      "buyExtras": "100",
      "maint": "50",
      "resale": "650",
      "sellFee": "10",
      "sellFixed": "25",
      "uses": "4"
    },
    "fields": {
      "rental": {
        "label": "Rental quote per project ($)",
        "select": false
      },
      "rentalExtras": {
        "label": "Rental shipping, waiver and other charges per project ($)",
        "select": false
      },
      "buy": {
        "label": "Purchase price including tax ($)",
        "select": false
      },
      "buyExtras": {
        "label": "Purchase accessories and shipping ($)",
        "select": false
      },
      "maint": {
        "label": "Ownership maintenance during horizon ($)",
        "select": false
      },
      "resale": {
        "label": "Expected resale gross proceeds at end ($)",
        "select": false
      },
      "sellFee": {
        "label": "Resale fee (%)",
        "select": false
      },
      "sellFixed": {
        "label": "Resale shipping and fixed costs ($)",
        "select": false
      },
      "uses": {
        "label": "Number of equivalent projects",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "rentTotal",
        "label": "Total rental cost",
        "expected": 640,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "resaleNet",
        "label": "Net resale proceeds",
        "expected": 560,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "own",
        "label": "Net ownership cost",
        "expected": 590,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "difference",
        "label": "Rent cost minus ownership cost",
        "expected": 50,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "threshold",
        "label": "First whole project count where purchase costs less",
        "expected": 4,
        "suffix": " projects",
        "fmt": "num"
      }
    ],
    "changes": [
      {
        "patch": {
          "uses": "1"
        },
        "key": "difference",
        "expected": -430
      },
      {
        "patch": {
          "resale": "0"
        },
        "key": "own",
        "expected": 1175
      },
      {
        "patch": {
          "rental": "0",
          "rentalExtras": "0"
        },
        "key": "threshold",
        "expected": "No positive crossover"
      }
    ],
    "invalid": {
      "uses": "0"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "rv-shore-power-load-checker",
    "locale": "en",
    "defaults": {
      "service": "split",
      "limit1": "50",
      "limit2": "50",
      "load1": "36",
      "load2": "15",
      "reserve": "20",
      "known": "yes"
    },
    "fields": {
      "service": {
        "label": "Confirmed RV service configuration",
        "select": true
      },
      "limit1": {
        "label": "Effective continuous limit leg 1 (A)",
        "select": false
      },
      "limit2": {
        "label": "Effective continuous limit leg 2 (A; 0 for single leg)",
        "select": false
      },
      "load1": {
        "label": "Simultaneous measured/nameplate input current leg 1 (A)",
        "select": false
      },
      "load2": {
        "label": "Simultaneous measured/nameplate input current leg 2 (A)",
        "select": false
      },
      "reserve": {
        "label": "Desired unused fraction of each entered limit (%)",
        "select": false
      },
      "known": {
        "label": "Confirmed loads, leg allocation and limits?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "margin1",
        "label": "Leg 1 remaining current",
        "expected": 14,
        "suffix": " A",
        "fmt": "num"
      },
      {
        "key": "margin2",
        "label": "Leg 2 remaining current",
        "expected": 35,
        "suffix": " A",
        "fmt": "num"
      },
      {
        "key": "budget1",
        "label": "Leg 1 desired usable budget",
        "expected": 40,
        "suffix": " A",
        "fmt": "num"
      },
      {
        "key": "budget2",
        "label": "Leg 2 desired usable budget",
        "expected": 40,
        "suffix": " A",
        "fmt": "num"
      },
      {
        "key": "status",
        "label": "Entered current budget screen",
        "expected": "Within both entered limits and desired reserve",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "load1": "45"
        },
        "key": "status",
        "expected": "Below entered limits but desired reserve not met"
      },
      {
        "patch": {
          "load2": "51"
        },
        "key": "status",
        "expected": "At least one entered current limit exceeded"
      },
      {
        "patch": {
          "known": "no"
        },
        "key": "status",
        "expected": "Limits or allocation unconfirmed; no capacity conclusion"
      }
    ],
    "invalid": {
      "service": "single"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "early-payment-discount-vs-keep-cash",
    "locale": "en",
    "defaults": {
      "invoice": "10000",
      "discount": "2",
      "early": "10",
      "net": "30",
      "cash": "12000",
      "buffer": "3000",
      "cashYield": "4",
      "apr": "8",
      "fee": "0",
      "borrow": "yes"
    },
    "fields": {
      "invoice": {
        "label": "Invoice amount ($)",
        "select": false
      },
      "discount": {
        "label": "Discount on invoice (%)",
        "select": false
      },
      "early": {
        "label": "Early payment day",
        "select": false
      },
      "net": {
        "label": "Normal due day",
        "select": false
      },
      "cash": {
        "label": "Available cash before payment ($)",
        "select": false
      },
      "buffer": {
        "label": "Required cash buffer ($)",
        "select": false
      },
      "cashYield": {
        "label": "Annual cash yield forgone (%)",
        "select": false
      },
      "apr": {
        "label": "Annual short-term borrowing rate (%)",
        "select": false
      },
      "fee": {
        "label": "Additional borrowing fee ($)",
        "select": false
      },
      "borrow": {
        "label": "Short-term borrowing actually available?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "saving",
        "label": "Invoice discount savings",
        "expected": 200,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "pay",
        "label": "Discounted payment",
        "expected": 9800,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "days",
        "label": "Days paid early",
        "expected": 20,
        "suffix": " days",
        "fmt": "num"
      },
      {
        "key": "rate",
        "label": "Simple annualized implied cost of skipping",
        "expected": 37.24489796,
        "suffix": "%",
        "fmt": "prec"
      },
      {
        "key": "shortfall",
        "label": "Funding needed to preserve buffer",
        "expected": 800,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "cost",
        "label": "Modeled funding and opportunity cost",
        "expected": 23.23287671,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "advantage",
        "label": "Modeled net discount benefit",
        "expected": 176.76712329,
        "suffix": "",
        "fmt": "money"
      },
      {
        "key": "status",
        "label": "Liquidity screen",
        "expected": "Borrowing required to preserve entered buffer",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "borrow": "no"
        },
        "key": "status",
        "expected": "Funding unconfirmed; early payment not funded in this scenario"
      },
      {
        "patch": {
          "cash": "20000"
        },
        "key": "shortfall",
        "expected": 0
      },
      {
        "patch": {
          "discount": "0"
        },
        "key": "rate",
        "expected": 0
      }
    ],
    "invalid": {
      "net": "10"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "usb-drive-smaller-than-advertised-capacity-checker",
    "locale": "en",
    "defaults": {
      "advertised": "1",
      "unit": "tb",
      "disk": "931.32",
      "target": "900",
      "other": "20",
      "unallocated": "11.32",
      "free": "500",
      "tolerance": "1"
    },
    "fields": {
      "advertised": {
        "label": "Advertised capacity (number)",
        "select": false
      },
      "unit": {
        "label": "Advertised unit",
        "select": true
      },
      "disk": {
        "label": "Reported whole physical disk capacity (GiB)",
        "select": false
      },
      "target": {
        "label": "Target partition capacity (GiB)",
        "select": false
      },
      "other": {
        "label": "All other partitions total (GiB)",
        "select": false
      },
      "unallocated": {
        "label": "Unallocated disk space (GiB)",
        "select": false
      },
      "free": {
        "label": "Free space within target partition (GiB)",
        "select": false
      },
      "tolerance": {
        "label": "Allowed reporting/rounding discrepancy (GiB)",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "expected",
        "label": "Advertised capacity converted to GiB",
        "expected": 931.3225746,
        "suffix": " GiB",
        "fmt": "num"
      },
      {
        "key": "difference",
        "label": "Expected minus reported whole disk",
        "expected": 0.0025746,
        "suffix": " GiB",
        "fmt": "prec"
      },
      {
        "key": "partitionGap",
        "label": "Whole disk minus listed partition totals",
        "expected": 0,
        "suffix": " GiB",
        "fmt": "prec"
      },
      {
        "key": "occupied",
        "label": "Target partition capacity minus free space",
        "expected": 400,
        "suffix": " GiB",
        "fmt": "num"
      },
      {
        "key": "outside",
        "label": "Space outside target partition",
        "expected": 31.32,
        "suffix": " GiB",
        "fmt": "num"
      },
      {
        "key": "status",
        "label": "Capacity reconciliation",
        "expected": "Reported whole disk and partitions reconcile within entered tolerance",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "disk": "900",
          "target": "870",
          "other": "20",
          "unallocated": "10"
        },
        "key": "status",
        "expected": "Whole-disk discrepancy exceeds entered tolerance; verify units and device"
      },
      {
        "patch": {
          "other": "10"
        },
        "key": "partitionGap",
        "expected": 10
      },
      {
        "patch": {
          "advertised": "1000",
          "unit": "gb"
        },
        "key": "expected",
        "expected": 931.3225746
      }
    ],
    "invalid": {
      "free": "901"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "camping-power-station-daily-energy-planner",
    "locale": "en",
    "defaults": {
      "capacity": "1000",
      "start": "100",
      "reserve": "20",
      "fridge": "50",
      "duty": "30",
      "ac": "120",
      "eff": "90",
      "dc": "60",
      "idle": "5",
      "idleHours": "12",
      "charge": "400",
      "days": "3"
    },
    "fields": {
      "capacity": {
        "label": "Battery-side usable energy at 100% (Wh)",
        "select": false
      },
      "start": {
        "label": "Starting charge (%)",
        "select": false
      },
      "reserve": {
        "label": "Minimum planned reserve (%)",
        "select": false
      },
      "fridge": {
        "label": "Fridge measured running input (W)",
        "select": false
      },
      "duty": {
        "label": "Fridge duty cycle (%)",
        "select": false
      },
      "ac": {
        "label": "Other AC appliance energy per day (Wh)",
        "select": false
      },
      "eff": {
        "label": "AC path efficiency (%)",
        "select": false
      },
      "dc": {
        "label": "Other battery-side DC energy per day (Wh)",
        "select": false
      },
      "idle": {
        "label": "Additional battery-side idle draw (W)",
        "select": false
      },
      "idleHours": {
        "label": "Idle draw hours/day",
        "select": false
      },
      "charge": {
        "label": "Battery-side recharge received each day (Wh)",
        "select": false
      },
      "days": {
        "label": "Trip days",
        "select": false
      }
    },
    "metrics": [
      {
        "key": "load",
        "label": "Modeled daily battery energy demand",
        "expected": 653.3333333,
        "suffix": " Wh",
        "fmt": "num"
      },
      {
        "key": "first",
        "label": "First-day charge before recharge",
        "expected": 346.6666667,
        "suffix": " Wh",
        "fmt": "num"
      },
      {
        "key": "end",
        "label": "End charge after last modeled day",
        "expected": 400,
        "suffix": " Wh",
        "fmt": "num"
      },
      {
        "key": "safeDays",
        "label": "Complete days before crossing reserve",
        "expected": 1,
        "suffix": " days",
        "fmt": "num"
      },
      {
        "key": "needed",
        "label": "Daily demand minus recharge, if positive",
        "expected": 253.3333333,
        "suffix": " Wh",
        "fmt": "num"
      },
      {
        "key": "unserved",
        "label": "Modeled energy demand not supplied over trip",
        "expected": 160,
        "suffix": " Wh",
        "fmt": "num"
      },
      {
        "key": "status",
        "label": "Trip energy screen",
        "expected": "Reserve crossed before a modeled daily recharge",
        "suffix": "",
        "fmt": "str"
      }
    ],
    "changes": [
      {
        "patch": {
          "charge": "700"
        },
        "key": "safeDays",
        "expected": 3
      },
      {
        "patch": {
          "days": "1"
        },
        "key": "end",
        "expected": 746.6666667
      },
      {
        "patch": {
          "reserve": "100"
        },
        "key": "safeDays",
        "expected": 0
      }
    ],
    "invalid": {
      "eff": "0"
    },
    "extra": [],
    "ui": {
      "start": "Evaluate example or inputs",
      "reset": "Reset",
      "prompt": "Enter your values or run the example.",
      "selected": "Selected",
      "heading": "Scenario results",
      "intro": "Example values are editable. Replace them with confirmed information from your own situation.",
      "error": "Enter valid inputs to continue."
    },
    "pair": null
  },
  {
    "slug": "usps-en-transito-llegando-tarde",
    "locale": "es",
    "defaults": {
      "status": "late",
      "days": "4",
      "due": "past",
      "standard": "unknown",
      "research": "no"
    },
    "fields": {
      "status": {
        "label": "Último estado de USPS",
        "select": true
      },
      "days": {
        "label": "Días desde el último registro físico de USPS",
        "select": false
      },
      "due": {
        "label": "Plazo de entrega previsto",
        "select": true
      },
      "standard": {
        "label": "Plazo de servicio de la clase de correo",
        "select": true
      },
      "research": {
        "label": "¿El rastreo oficial ofrece un paso de investigación?",
        "select": true
      }
    },
    "metrics": [
      {
        "key": "state",
        "label": "Interpretación del rastreo",
        "expected": "USPS informa movimiento en su red",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "next",
        "label": "Próximo paso sugerido",
        "expected": "Contacte a USPS y al remitente por la demora",
        "suffix": "",
        "fmt": "str"
      },
      {
        "key": "days",
        "label": "Días desde el registro físico",
        "expected": 4,
        "suffix": " días",
        "fmt": "num"
      }
    ],
    "changes": [
      {
        "patch": {
          "research": "yes"
        },
        "key": "next",
        "expected": "Siga el paso de investigación del rastreo oficial"
      },
      {
        "patch": {
          "status": "partner"
        },
        "key": "next",
        "expected": "Pregunte al remitente por la entrega a USPS"
      },
      {
        "patch": {
          "due": "within",
          "standard": "within"
        },
        "key": "next",
        "expected": "Vigile el rastreo y conserve la fecha estimada"
      }
    ],
    "invalid": {
      "days": "-1"
    },
    "extra": [],
    "ui": {
      "start": "Evaluar ejemplo o valores",
      "reset": "Restablecer",
      "prompt": "Introduzca sus valores o evalúe el ejemplo.",
      "selected": "Selección",
      "heading": "Resultados del escenario",
      "intro": "Los valores iniciales son un ejemplo editable. Use los datos de su situación.",
      "error": "Introduzca valores válidos."
    },
    "pair": "usps-in-transit-next-facility-arriving-late"
  }
];
