# Tulyro — Weekly Performance (§9)

**Engine:** SEO Growth Engine §9 (continuous improvement loop).
**Rule:** every weekly entry compares real GSC data week-over-week, separates correlation from proven causation, and flags insufficient data rather than inventing conclusions. No entry may contain a traffic, ranking, CTR, or volume number that did not come from GSC (or a cited public source). Never promise AI citations or rich results.

## How to fill this file (weekly routine)

1. Pull the last full 7 days from GSC (property `https://tulyrotools.vercel.app/`): Performance → clicks, impressions, average CTR, average position; split by query, page, country, device.
2. Fill the tables below with the new week's numbers + the previous week's numbers + the delta.
3. Competitor-change notes: one line per competitor move observed that week (new page/blog, title change, visible ranking change) with the source (public SERP / their site) and date. No private-analytics claims.
4. Wins/losses diagnosis: what changed, what plausibly caused it (evidence), what is still correlation-only.
5. Next action: exactly one highest-value action for the coming week (plus its owner + verification method).
6. First real comparison runs after a full week of GSC data exists. Until then: INSUFFICIENT DATA.

## Week of 2026-10-14 (first entry) — INSUFFICIENT DATA

**Site went live 2026-10-14. GSC verified 2026-10-14. Sitemap submitted, status Success (2026-10-14). GSC has ~zero data. No conclusions drawn — any clicks/impressions/ranking number for this week would be invented.**

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | insufficient data | — (no prior week) | — | Site live <1 day |
| GSC impressions | insufficient data | — | — | Site live <1 day |
| Average CTR | insufficient data | — | — | No clicks/impressions yet |
| Average position | insufficient data | — | — | No position data yet |
| Indexed pages (GSC) | insufficient data | — | — | Sitemap Success; indexing pending Google crawl |
| Sitemap URLs submitted | 18 at submit time (23 live after sprint batch 1 — 18 + 5 guides) | — | — | Guides added to sitemap in batch 1 (`e871f83`) |

### Top queries (this week)

insufficient data — no GSC query data yet.

### Top pages (this week)

insufficient data — no GSC page data yet.

### Countries (this week)

insufficient data — no GSC country data yet.

### Competitor-change notes (this week)

None logged yet — tracking system building (see `competitor-tracking.md`). No competitor conclusions drawn this week.

### Wins / losses diagnosis (this week)

None — insufficient data. Correlation vs causation is not assessable with ~zero data.

### Next action

1. Wait for GSC data to accumulate; Sam runs GSC "Request Indexing" on key pages (homepage + 11 tools) via URL Inspection. Verification: GSC index-coverage numbers next week.
2. Do NOT act on this week's (non-)data — no title/meta rewrites, no content changes justified by rankings until a full week of GSC data exists.

## Week of 2026-10-19 (Day 6 — first weekly review) — INSUFFICIENT DATA

**No GSC data pasted by Sam this week → all performance metrics remain insufficient
data.** Last known indexing state (Sam, 2026-10-17): homepage + `/guides/` INDEXED;
`/tools/` "URL is unknown to Google"; EMI + BMI pages "Discovered – currently not
indexed". Shipped since that check: `/tools/` sitemap referring fix (`2307544`),
noindex removal from hubs (`bc37502`), BMI guide cross-links (`7f6bfba`), content depth
to ~1500 words on EMI/BMI/Age (`ecafee7`), and the CGPA conversion table (this run).
Expectation (not data): `/tools/` enters the index via the resubmitted sitemap and
EMI/BMI move from Discovered → Indexed on Google's next pass. No ranking, click, CTR,
or volume number is claimed — none exists.

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | insufficient data | insufficient data | — | No Sam GSC paste |
| GSC impressions | insufficient data | insufficient data | — | — |
| Average CTR | insufficient data | insufficient data | — | — |
| Average position | insufficient data | insufficient data | — | — |
| Indexed pages (GSC) | insufficient data (last known: homepage + /guides/) | insufficient data | — | 2026-10-17 Sam report; no fresh check |
| Sitemap URLs submitted | 29 (was 18 at submit, 23 on 2026-10-14) | 23 | +6 | New guides + tools pages |

### Top queries (week of 2026-10-19)

insufficient data — no GSC query data yet.

### Top pages (week of 2026-10-19)

insufficient data — no GSC page data yet.

### Countries (week of 2026-10-19)

insufficient data — no GSC country data yet.

### Competitor-change notes (week of 2026-10-19)

- Baseline established in `competitor-log.md` (created this run). calculator.net
  `/loan-calculator.html` title: "Loan Calculator" (short, ~30 KB page). wordcounter.net:
  title "WordCounter - Count Words & Correct Writing", 800+ visible words, zero tables —
  the tool+blog flywheel pattern (Insight 2) is visibly live there. No GSC-impression
  driven checks possible yet (no GSC data) — skipped honestly per routine.

### Wins / losses diagnosis (week of 2026-10-19)

- Audit + security posture: genuine progress, evidence-backed — hardening headers
  (S1–S3) fixed and verified live; git-history secret scan clean (S7 closed);
  calculation spot-checks all recomputed correctly; all 29 sitemap URLs return 200.
- No traffic wins/losses can be diagnosed — correlation vs causation is not assessable
  with zero GSC data. Any "ranking improved because of the sitemap fix" claim would be
  invented. Wait for a full week of data.

### Next action (week of 2026-10-19)

1. Sam re-checks GSC URL Inspection for `/tools/`, EMI, BMI, and the CGPA guide
   (index status after the sitemap fix + this run's content addition). Owner: Sam.
   Verification: fresh GSC index-coverage numbers in next week's entry.
2. Do NOT act on rankings until a full week of GSC data exists — next week's highest-value
   action gets picked from real queries (near-misses at position 4–15 per routine §7).

## Template — Week of YYYY-MM-DD (copy for each new week)

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | | | | |
| GSC impressions | | | | |
| Average CTR | | | | |
| Average position | | | | |
| Indexed pages (GSC) | | | | |
| Sitemap URLs submitted | | | | |

### Top queries (week of YYYY-MM-DD)

| Query | Clicks | Impressions | CTR | Avg position | Δ vs last week |
|---|---|---|---|---|---|
| | | | | | |

### Top pages (week of YYYY-MM-DD)

| Page | Clicks | Impressions | CTR | Avg position | Δ vs last week |
|---|---|---|---|---|---|
| | | | | | |

### Countries (week of YYYY-MM-DD)

| Country | Clicks | Impressions | CTR | Avg position |
|---|---|---|---|---|
| | | | | |

### Competitor-change notes (week of YYYY-MM-DD)

- (competitor, date, observed public change, source, plausible implication — no private-data claims)

### Wins / losses diagnosis (week of YYYY-MM-DD)

- Win: (what changed + evidence for cause; mark correlation-only where applicable)
- Loss: (what changed + evidence for cause; mark correlation-only where applicable)

### Next action (week of YYYY-MM-DD)

1. (one highest-value action, owner, verification method)

## Week of 2026-10-26 (Day 13) — GSC data pending (Sam has not pasted fresh GSC data)

**Measured facts only.** No GSC numbers were pasted for this week, so all GSC rows are
"insufficient data" — nothing is invented. Last known GSC state (Argon audit,
2026-10-25, real GSC data): **0 clicks / 0 impressions**, 10 of 30 sitemap URLs
indexed at that time. Site is now 36 URLs live (6 new guides landed 2026-10-25,
commit `2760da0`).

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | insufficient data | 0 (2026-10-25 Argon audit) | — | No fresh GSC paste this run |
| GSC impressions | insufficient data | 0 (2026-10-25 Argon audit) | — | No fresh GSC paste this run |
| Average CTR | insufficient data | — | — | No data |
| Average position | insufficient data | — | — | No data |
| Indexed pages (GSC) | insufficient data | 10 of 30 (2026-10-25) | — | Re-check needed after 36-URL sitemap settles |
| Sitemap URLs submitted | 36 live | 30 (2026-10-25) | +6 | 6 new guides (Days 7–12) |

### Top queries (week of 2026-10-26)

insufficient data — no fresh GSC paste.

### Top pages (week of 2026-10-26)

insufficient data — no fresh GSC paste.

### Countries (week of 2026-10-26)

insufficient data — no fresh GSC paste.

### Competitor-change notes (week of 2026-10-26)

- Public SERP check 2026-10-26 ("EMI calculator India monthly payment", verified-public):
  top results are ClearTax, GoPocket, hrcalcy.in, swastika.co.in, buddyloan, fundulator.in.
  No ranking claim about Tulyro is made from this — it only shows who visibly ranks today.
- hrcalcy.in (small newer site, verified-public) ranks with a full amortisation schedule
  plus reverse modes (find loan amount / tenure, rate-change impact, CSV download).
  Implication (correlation-only): schedule depth is a visible pattern among ranking EMI
  pages — our EMI guide now has a 12-month schedule table (this run, commit `f1f8c5a`).
  Whether it moves rankings is unproven until GSC shows impressions.

### Wins / losses diagnosis (week of 2026-10-26)

- Win: EMI guide now carries a verified month-by-month amortisation table (all figures
  independently recomputed; totals match the guide's worked example exactly). Evidence
  for the change is the live page itself; any ranking effect is correlation-only until
  GSC data arrives.
- Loss: none measured — no GSC data to show a loss.
- Open: HSTS flags missing live (Low, doc-accuracy + hardening) — next-run fix candidate.

### Next action (week of 2026-10-26)

1. Set full HSTS (`max-age=63072000; includeSubDomains; preload`) via `vercel.json`
   headers + correct the stale HSTS row in `docs/website-audit/security.md`; verify
   live with `curl -I`. Owner: weekly run. (Sam-side: paste fresh GSC data when
   available so the next weekly entry can compare real numbers.)

## Week of 2026-11-09 (Day 27) — GSC data pending (Sam has not pasted fresh GSC data)

**Measured facts only.** No fresh GSC paste this run, so all GSC rows are
"insufficient data" — nothing is invented. Last known GSC state (8 Nov read,
data 22 Oct–6 Nov): **5 clicks / 606 impressions / CTR 0.8% / avg position
53.3**; top queries unix timestamp 21, attendance 12, web speech 10, epoch
converter 10, epoch timestamp 8; brand query "tulyro" still 0 impressions.
That read is NOT this week's data — no week-over-week comparison is made.

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | insufficient data | 5 (8 Nov read, data to 6 Nov) | — | No fresh GSC paste this run |
| GSC impressions | insufficient data | 606 (8 Nov read, data to 6 Nov) | — | No fresh GSC paste this run |
| Average CTR | insufficient data | 0.8% (8 Nov read) | — | No data |
| Average position | insufficient data | 53.3 (8 Nov read) | — | No data |
| Indexed pages (GSC) | insufficient data | unknown | — | Re-check needed once fresh GSC data lands |
| Sitemap URLs submitted | 88 live | 36 (2026-10-26) | +52 | Mostly Hermes PDF/media tools + guides since 26 Oct; +1 this run |

### Top queries (week of 2026-11-09)

insufficient data — no fresh GSC paste. Last known (8 Nov read): unix timestamp
21 imp, attendance 12, web speech 10, epoch converter 10, epoch timestamp 8.

### Top pages (week of 2026-11-09)

insufficient data — no fresh GSC paste.

### Countries (week of 2026-11-09)

insufficient data — no fresh GSC paste.

### Competitor-change notes (week of 2026-11-09)

- Public SERP check 2026-11-09 ("how much house can I afford 28/36 rule",
  verified-public): top results are wisemoneylife.com, investormint.com,
  mortgagepal.co, capstag.com, ponderloop.com. Pattern: 28/36 explainer +
  income-level tables + worked examples + DTI caps + conservative alternatives
  (25% take-home). Tulyro had no page for this query; this run shipped the
  affordability guide (commit `b6e75fd`) with our own independently computed
  numbers. Whether it moves rankings is unproven until GSC shows impressions
  (correlation-only).
- Public SERP check 2026-11-09 ("epoch converter", verified-public): top
  results are induwara.lk, toolbelt.khadirullah.com, thetoolskit.co,
  timecnv.com, at-use.com, edarabia.com. Tulyro is not in the top 6 for the
  generic query; our GSC shows 10 impressions for "epoch converter" (8 Nov
  read), so we rank somewhere below page 1. Pattern among rankers: multi-unit
  support (s/ms/µs/ns), live clock, code samples, Year-2038 explainers. Our
  epoch tool + guide already cover seconds/ms + 2038; µs/ns support is a
  future candidate, not committed.

### Wins / losses diagnosis (week of 2026-11-09)

- Win: R8 closed — mortgage affordability guide live (commit `b6e75fd`),
  verified HTTP 200 with all computed figures present; sitemap 88. Evidence
  for the change is the live page itself; any ranking effect is
  correlation-only until GSC data arrives.
- Win: 26 Oct HSTS finding closed — full HSTS (`includeSubDomains; preload`)
  verified live by curl.
- Loss: none measured — no GSC data to show a loss.
- Open: `npm audit` still proxy-blocked (S6); H6 CSP smoke test still unrun;
  H3/H5 open.

### Next action (week of 2026-11-09)

1. Sam-side: paste fresh GSC data when available so the next weekly entry can
   compare real numbers (especially whether the affordability guide and the
   epoch/BMI depth work earned impressions).
2. Next weekly run: H6 CSP smoke test via local-serve + screenshot pass
   (scripted Chromium cannot reach the internet on this VM — serve the built
   `out/` locally instead).

## Week of 2026-11-16 (post-campaign — Day 30 ended Fri 2026-11-13) — GSC DATA PENDING

**No fresh GSC data was pasted for this week, so no week-over-week comparison is possible. Last reported GSC (14 Nov read): 779 impressions / 5 clicks / position 55.6 / CTR 0.6% over 28 days — cited as last-known only, not this week's data. Any ranking or traffic claim for this week would be invented.**

| Metric | This week | Previous week | Delta | Note |
|---|---|---|---|---|
| GSC clicks | insufficient data | insufficient data (no fresh paste) | — | GSC data pending |
| GSC impressions | insufficient data | insufficient data | — | GSC data pending |
| Average CTR | insufficient data | insufficient data | — | GSC data pending |
| Average position | insufficient data | insufficient data | — | GSC data pending |
| Indexed pages (GSC) | insufficient data | insufficient data | — | GSC data pending |
| Sitemap URLs live | 96 (curl, 2026-11-16) | 88 (9 Nov) | +8 | 9 new pages since 9 Nov (6 tools + 2 guides + 1 tool route); all present in live sitemap + llms.txt |

### Top queries (this week)

insufficient data — no fresh GSC paste.

### Competitor-change notes (week of 2026-11-16)

- Public SERP check 2026-11-16 ("BMI calculator healthy weight range",
  verified-public): top results are zencalcy.com, calkulator.in, calqit.com,
  calcpocket.com, helpcalculate.com. Pattern: healthy weight range for your
  height + weight-to-gain/lose delta + BMI Prime + WHO category table.
  Tulyro is not in the top 5 for the generic query. Our BMI tool already
  shows the healthy range (WHO + Indian/Asian ICMR scales) — parity on the
  core pattern; BMI Prime is a possible future addition, not committed.
  Whether any of this moves rankings is unproven until GSC shows
  impressions (correlation-only).

### Wins / losses diagnosis (week of 2026-11-16)

- Win: H6 closed — CSP smoke test passed on a fresh HEAD build (360px +
  1280px × 4 pages, 0 errors/0 failed requests/0 overflow). First
  evidence-based responsive check, not code-only.
- Win: 9 new pages since 9 Nov all live, sitemap + llms.txt current, hub
  links verified (each new tool has 4 inbound files; hub pages link them).
- Win: all gates green this run — `tsc --noEmit` ✓, `eslint .` ✓ (0 errors,
  9 pre-existing warnings), vitest 170/170 ✓ (up from 117/117 on 9 Nov),
  `next build` ✓.
- Loss: none measured — no GSC data to show a loss.
- Open: `npm audit` still proxy-blocked (S6); H3/H5 open; ACAO:* Info
  re-verified as Vercel-side, harmless.

### Next action (week of 2026-11-16)

1. Sam-side: paste fresh GSC data when available so the next weekly entry can
   compare real numbers (especially whether the 9 new tools/guides and the
   affordability guide earned impressions).
2. Next weekly run: attempt a verified repro for H5 (ToolPanel state resets)
   — the last open hypothesis with a code-side path.

## Week of 2026-11-23 — Weekly run (post-campaign)

### Measured facts (this run)

- Calc spot-checks ✓ (EMI ₹100,000@12%/12mo = 8,884.88 / BMI
  70kg/175cm = 22.9 / Age 2000-01-01 = 26y on 2026-11-23; formulas
  verified in `src/tools/emi|bmi|age/logic.ts`).
- 9/9 sampled real routes → 200 on tulyro.online (EMI, BMI, Age,
  attendance, pdf-to-jpg, split-pdf, merge-pdf, compress-pdf,
  affordability guide). Live sitemap 96 URLs (unchanged).
- Live security headers ✓ (enforcing CSP, HSTS, XFO DENY, nosniff,
  Referrer-Policy, Permissions-Policy). Secrets clean. `npm audit`
  still 403-blocked by egress proxy (S6, open since 14 Oct).
- Fix landed: merge-pdf FAQs 4 → 9 + "bit-level fidelity" overclaim
  corrected (commit 5e4426d). Gates all green: `tsc --noEmit` ✓,
  `eslint .` ✓ (0 errors, 9 pre-existing warnings), vitest 183/183 ✓
  (up from 170/170 on 16 Nov), `next build` ✓. Live verified after
  deploy: merge-pdf HTTP 200, all 5 new FAQs present in page JSON-LD.
- Competitor re-sweep: attendance-calculator SERP top 4 are
  calcshala.in, proems.in, gyanpark.com, tools.openeducat.org — all
  show formula + worked examples + FAQ + classes-needed tables.
  Tulyro is not in the top 4 for the generic query (verified-public);
  our page is at parity on the core pattern (formula, worked examples,
  "Classes Left This Term"). Whether any of this moves rankings is
  unproven until GSC shows impressions (correlation-only).

### Wins / losses diagnosis (week of 2026-11-23)

- Win: FAQ-expansion thread (AP-M15) now covers merge-pdf — the PDF
  tool family is nearly complete at 8–9 FAQs (only pdf-tools hub and
  rotate-pdf remain at 4).
- Win: all gates green this run; live deploy verified, not assumed.
- Loss: none measured — no GSC data to show a loss.
- Open: `npm audit` still proxy-blocked (S6); H3/H5 open; ACAO:*
  Info re-verified as Vercel-side, harmless.

### Next action (week of 2026-11-23)

1. Sam-side: paste fresh GSC data when available so the next weekly
   entry can compare real numbers (especially whether the PDF-tool FAQ
   expansions earned impressions).
2. Next weekly run: continue the AP-M15 FAQ thread — rotate-pdf (4
   FAQs) is the next thinnest PDF-family page; attempt a verified
   repro for H5 (ToolPanel state resets) if time allows.

## Week of 2026-11-30 — Weekly run (post-campaign)

### Measured facts (this run)

- Calc spot-checks ✓ (EMI ₹100,000@12%/12mo = 8,884.88 / BMI
  70kg/175cm = 22.9 / Age 2000-01-01 = 26y on 2026-11-30; formulas
  verified in `src/tools/emi|bmi|age/logic.ts`).
- 7/7 sampled real routes → 200 on tulyro.online after trailing-slash
  redirect (EMI, BMI, Age, attendance, rotate-pdf, merge-pdf,
  pdf-to-jpg); homepage + affordability guide + sitemap.xml also 200.
  Live sitemap 96 URLs (unchanged).
- Live security headers ✓ (enforcing CSP, HSTS, XFO DENY, nosniff,
  Referrer-Policy, Permissions-Policy). Secrets clean. `npm audit`
  still 403-blocked by egress proxy (S6, open since 14 Oct).
- Fix landed: image-compressor FAQs 4 → 9 + false "WebAssembly &
  Canvas" claim removed (content intro + ToolPanel badge) + UPSC/SSC
  FAQ corrected to name the real preset buttons (commit ef3ef74).
  Gates all green: `tsc --noEmit` ✓, `eslint .` ✓ (0 errors, 9
  pre-existing warnings), vitest 186/186 ✓ (up from 183/183 on
  23 Nov), `next build` ✓. Live verified after deploy: new FAQs
  present in page HTML, 0× "WebAssembly" left on the page.
- Competitor re-sweep: "compress image to 20kb" SERP top 5 are
  imageedit.in, sahiupload.com, photoresizer.in, tools.raahupsc.com,
  dev.to/WebToolsHub — all show batch upload (up to 30 images, ZIP),
  HEIC support, clipboard paste, worked examples + exam tables.
  Tulyro is not in the top 5 for this query (verified-public);
  our page is single-file, JPG-only output, no batch. Whether any of
  this moves rankings is unproven until GSC shows impressions
  (correlation-only). **GSC data pending** — no week-over-week
  comparison possible; last reported 14 Nov (779 imp / 5 clicks /
  pos 55.6 / CTR 0.6%, 28d) is last-known only.

### Wins / losses diagnosis (week of 2026-11-30)

- Win: AP-M15 FAQ thread now covers image-compressor — the only
  4-FAQ page left is done; the thinnest remaining pages are now
  gst-calculator (5) and image-resizer / word-counter / text-to-
  speech / hash-generator / base64 / invoice-generator /
  fake-text-generator / barcode-generator / json-to-csv (6 each).
  Note: rotate-pdf was already at 9 FAQs (29 Nov commit 797448c),
  so the 23 Nov next action pointing at it is superseded.
- Win: a second false-engine claim caught and fixed (same class as
  the 29 Nov pdf-tools WebAssembly fix) — content accuracy keeps
  improving without any tool-logic change.
- Loss: none measured — no GSC data to show a loss.
- Open: `npm audit` still proxy-blocked (S6); H3/H5 open; ACAO:*
  Info re-verified as Vercel-side, harmless.

### Next action (week of 2026-11-30)

1. Sam-side: paste fresh GSC data when available so the next weekly
   entry can compare real numbers (especially whether the FAQ
   expansions earned impressions).
2. Next weekly run: continue the AP-M15 FAQ thread — gst-calculator
   (5 FAQs) is the next thinnest page; attempt a verified repro for
   H5 (ToolPanel state resets) if time allows.
