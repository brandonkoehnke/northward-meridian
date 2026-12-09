# CONTENT-8 synthetic fixtures and independent expectations

These fixtures contain synthetic test strings, not user uploads. `PRIVATE-*` markers are deliberate sentinels for report/network privacy tests. Coordinates 40.5, -74 and 2024 timestamps are fixed test inputs, not a claim about a real photograph/person.

`generate-oracles.py` uses Python's standard `csv` module and Pillow to create/read back golden CSV and metadata expectations. Python/Pillow are optional fixture-regeneration tools, not application or routine QA dependencies. The committed fixtures are used directly by Node/Playwright tests. Regenerate only deliberately, review binary and oracle changes together, and do not replace an independent expected result with output from the engine being tested.

- `csv-oracle.json`: Python csv writer/reader round-trips across four separators, Unicode, doubled quotes and multiline fields.
- `gps-orientation.jpg`, `metadata-oracle.json`: independent Pillow encoder/read-back, 300 x 200 stored dimensions, orientation 6, GPS 40.5/-74 and synthetic camera/artist/serial fields. Orientation-aware preview must be 200 x 300.
- `clean.jpg`, `clean.png`, `clean.webp`, `clean.tiff`: 300 x 200 reference containers; metadata scanner does not certify compressed-image integrity or PNG CRCs.
- `bad-offset.tiff`, `cycle.tiff`: hostile offsets and IFD-cycle detection.
- `malformed.csv`, `invalid-utf8.txt`, `invalid.vtt`: truncated quoting, invalid UTF-8 and reverse timing; never silently repaired.
- `spanish.csv`: semicolon/decimal-comma/accented fixture for shared EN/ES parsing.
- `valid.srt`: two 2-second cues; the 12-character first text has 6 characters/second.
- `registry.json`: the exact ten new published route identities used by integration/browser tests and packaging.

Independent calculation expectations: 6000 x 4000 pixels on 10 x 8 inches yields 500 PPI after a 5000 x 4000 crop (500-pixel centered left offset), or 600 PPI with the whole image retained and 2/3-inch top/bottom borders. Default shipping exterior dimensions round to 13 x 11 x 7 inches: 1001/139 = 7.2014... DIM pounds, rounded to 8 billable pounds versus 3 actual. Default filament has 750-250 = 500 g remaining, 120 x 2 x 1.10 = 264 g reserved, and 264 x 25 / 1000 = 6.60 modeled cost.

`content8-worker.mjs` uses an adapter around **real Node worker_threads** to exercise the production worker module and lifecycle. It is explicitly not browser/Next.js evidence. The real browser tests live in `tests/browser/content8.spec.mjs` and must pass in the full Chromium and focused Firefox/WebKit gates.
