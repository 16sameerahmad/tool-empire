# Tulyro — Monthly Performance Record

**Rule:** one entry per month, dated. Same honesty rules as weekly-performance.md:
no traffic/ranking/CTR/volume number that did not come from GSC or a cited public
source. Where GSC data is stale, say so explicitly and never interpolate.

## 2026-11-01 — Monthly review: October 2026 → November 2026

**GSC state used:** Sam-pasted / memory-recorded GSC check 27 Oct ~13:56 IST
(cited: `~/memory/2026-10-28.md`, `~/memory/2026-10-27.md`). No newer GSC paste
exists as of 2026-11-01. All figures below are real-recorded or labeled.

### GSC (tulyro.online property) — last real check 2026-10-27

| Metric | Value | Note |
|---|---|---|
| Clicks (22–25 Oct) | 0 | First data period ever |
| Impressions (22–25 Oct) | 4 | First impressions ever |
| Avg position | 78.5 | Page-8 territory, expected for a fresh domain |
| Indexed pages | 10 (of 30 known at the time) | Report data dated 23 Oct; does not prove all 30 indexed |
| Top queries | "site:vercel.app free" (1), "how to calculate emi manually" (1), "site:vercel.app test" (1) | "how to calculate emi manually" sits at pos 74 — near-miss candidate |
| Brand "tulyro" | 0 impressions | Not ranking; target: #1 in 1–2 weeks (told to Sam 30 Oct) |

### Month vs baseline (2026-10-13/14 → 2026-11-01)

| Metric | Baseline | Now (2026-11-01) | Source |
|---|---|---|---|
| Live domain | tulyrotools.vercel.app | **tulyro.online** (308 from old host) | live curl this run |
| Sitemap URLs | 18 (23 after sprint batch 1) | **71** | live sitemap.xml this run |
| Tool pages | 11 | **31** (+20: SIP, SWP, Lumpsum, CAGR, PPF, SGPA→CGPA, GST, Income Tax, Percentage, Attendance, Password, JSON Formatter, Epoch Converter, PDF Tools, QR Code, Image Resizer, Remove Background, UUID, Case Converter, Markdown Editor) | live sitemap + git log |
| Guide pages | 4 | **26** (+22 pillar/how-to/comparison guides) | live sitemap + git log |
| Tests | 33/33 | 64/64 green (recorded 2026-10-27) | memory 2026-10-28.md |
| CSP | Report-Only | **Enforcing** (`default-src 'self'; ... wasm-unsafe-eval` for on-device AI) | live headers this run |
| HSTS | `max-age=63072000` only | **Full: `max-age=63072000; includeSubDomains; preload`** | live headers this run — closes the 2026-10-26 doc-accuracy finding |
| security.txt | absent | **live** (`/.well-known/security.txt` → 200) | live curl this run |
| GSC property (tulyro.online) | n/a | Verified 2026-10-23; sitemap Success, resubmitted 27 + 30 Oct (71 URLs) | memory 2026-10-28/29/30.md |
| Bing Webmaster | not started | Verified 27 Oct via GSC import; sitemap Success, 53 URLs discovered | memory 2026-10-28.md |
| GA4 | blocked on Sam's decision | **Decided + live** — zero-PII GA4 event tracking + custom events (commits `59769d6`, `5c2faf3`) | git log |
| E-E-A-T bylines | pending Sam's decision | **Live** — author credentials + bylines (commit `722cf19`) | git log |
| Authoritative backlinks | 0 | **2 in motion:** FreeStartupListing.org listing LIVE; LaunchFree.io submitted (approval pending) | memory 2026-10-29.md |
| GSC indexing requests | n/a | **16 confirmed "Indexing requested"** (6 on 28 Oct, 6 on 29 Oct, ~4–7 on 30 Oct) — requested ≠ indexed | memory 2026-10-28/29/30.md |
| Embed routes | none | **Live** for all tools (modal + copyable snippet, commit `a4d9d7e`) | git log |
| 301 redirects | none | **Legacy `/tools/<slug>` → cluster URLs** (commit `79d67a5`) | git log |
| Mobile crash (Bg Remover) | n/a | **Fixed 27 Oct** — downscale to 1024/1600px, blob URLs, fast-AI mode on phones, 25MB cap | memory 2026-10-28.md |
| Verified bugs | 0 | **Still 0 verified** — no verified functional bug since baseline | bugs.md |

### Wins (evidence attached)

1. **Domain migration completed** — tulyro.online live, GSC-verified, sitemap Success,
   308 redirects from tulyrotools.vercel.app (live-verified 2026-11-01). Removes the
   AdSense-on-subdomain risk flagged at baseline.
2. **Velocity without breakage** — 20 tools + 22 guides + schema/PWA/embed/redirects
   shipped in one month; tests 64/64 green (27 Oct); all new sitemap URLs live-200.
3. **Security hardening completed** — report-only CSP → enforcing CSP (commit
   `756d375`), full HSTS + preload, security.txt, anti-scraper bot rules + probe
   intercepts. Only S6 (dependency scan) remains unverified — blocked by egress proxy,
   not by inaction.
4. **Search-discovery pipeline live** — GSC + Bing properties, IndexNow (all 54 URLs
   28 Oct), 16 indexing requests, 2 directory backlinks in motion, Product Hunt
   re-launch 27 Oct (0 votes / 0 traffic — honest result, not a win).
5. **GSC's first real signal** — 4 impressions, 0 clicks, pos 78.5. Thin, but it is
   real data, and "how to calculate emi manually" (pos 74) is a genuine near-miss
   query to support next month.

### Losses / honest setbacks

- **Zero clicks after 18 days live** (22–25 Oct window). Expected for a fresh domain,
  but it means no content conclusion is provable yet — every ranking claim about
  October's fixes is correlation-only.
- **Product Hunt re-launch: 0 votes, 0 traffic.** Distribution channel produced
  nothing measurable. The pinned first comment still reads "I'm Adil" (Sam-side).
- **Brand term "tulyro" not ranking at all** as of 27 Oct. No branded impressions.
- **Doc drift:** these docs (seo/ + website-audit/) describe the vercel.app era
  (23–36 URLs) while the live site is at 71 URLs on tulyro.online. Docs lag reality
  — risk of stale audits basing decisions on old facts. A docs-refresh pass is now
  P1 (roadmap.md).

### What stays open (not losses, just pending)

- H3 (TTS real-voice manual check, Sam-side), H5 (ToolPanel state-reset review —
  needs a verified repro first), S6 (npm audit still 403-blocked).
- New hypothesis H6 (bugs.md): full-page smoke test under the enforcing CSP — no
  breakage reported, but the audit's own rule said "test every tool page after"
  applying CSP, and that test has not been documented.
- Tool-page/guide coverage is now near-complete for India/Global top-10 lanes;
  remaining guide gaps: PDF Tools, QR Code, Remove Background, Income Tax,
  Percentage, PPF, SGPA guides. Mortgage affordability (28/36 rule) remains the
  single biggest unshipped competitor gap.

## 2026-12-01 — Monthly review: November 2026 → December 2026

**GSC state used:** Sam-pasted / memory-recorded GSC read 25 Nov 2026 (28d),
cited `~/memory/2026-11-26.md` + `~/memory/2026-11-30.md`. No newer GSC paste
exists as of 2026-12-01. All figures below are real-recorded or labeled.

### GSC (tulyro.online property) — last real check 25 Nov 2026

| Metric | Value | Note |
|---|---|---|
| Clicks (28d) | 5 | Flat vs 14 Nov read (5) |
| Impressions (28d) | 772 | Flat vs 14 Nov read (779) — down 7, noise-level |
| Avg position | 55.5 | Flat vs 55.6 on 14 Nov |
| CTR | 0.6% | Unchanged |
| Top queries | unix timestamp 33 imp @ pos 59.2; attendance calculator 12 imp @ pos 17.7 | Attendance is the nearest page-1 candidate; unix timestamp is top by impressions but page 6 |
| Brand "tulyro" | 0 impressions (last read 8 Nov; no newer brand data) | Still not ranking |
| Indexed pages | **8 of 96** (27 Nov read) | 0 flips in 3+ weeks despite 54 accepted indexing requests — the month's central finding |

### Indexing pipeline (memory-recorded, Nov)

- Cumulative indexing requests accepted: **54** by 28 Nov (10 on 21 Nov, 1 on
  22 Nov, 11 on 23 Nov, 11 on 25 Nov, 11 on 27 Nov, 9 on 28 Nov); 0 accepted
  24 Nov (rolling quota). 30 Nov: pdf-to-jpg accepted, then quota hit;
  remaining 6 PDF pages retry 1 Dec.
- Sitemap removed + resubmitted fresh 28 Nov (Success, 96 pages).
- First propagation signal: uuid-generator is the first inspected URL to show
  a referring sitemap detected (24 Nov). No requested URL has flipped to
  indexed yet — **requested ≠ indexed**, and no ranking change may be
  attributed to any November fix while impressions stay flat.

### Month vs baseline (2026-10-13/14 → 2026-12-01)

| Metric | Baseline | 1 Nov | Now (2026-12-01) | Source |
|---|---|---|---|---|
| Sitemap URLs | 18 (23 after batch 1) | 71 | **96** | live sitemap.xml this run |
| Tool pages | 11 | 31 | **53** (58 tool-cluster routes incl. 5 hubs) | live sitemap + diff vs keyword-map.md |
| Guide pages | 4 | 26 | **32** (3 verified new in Nov: affordability, percentage, TTS-voices; the 26→32 gap includes a 1-Nov undercount — not claimed as 6 shipped) | live sitemap + git log |
| Tests | 33/33 | 64/64 (27 Oct) | **188/188** (30 Nov rank-fix commit) | git log `bee15c3` |
| Commits on main since 1 Nov | — | — | **86** | git log this run |
| CSP | Report-Only | Enforcing | **Enforcing, unchanged** | live headers this run |
| HSTS | `max-age=63072000` only | Full + preload | **Full + preload, unchanged** | live headers this run |
| GSC 28d | ~zero | 0 clicks / 4 imp (27 Oct) | **5 clicks / 772 imp / pos 55.5 / CTR 0.6%** (25 Nov) | memory 2026-11-26.md |
| Indexed pages | 0 known | 10 of 30 (25 Oct) | **8 of 96** (27 Nov) | memory 2026-11-27.md |
| Backlinks | 0 | 2 in motion | **1 live** (FreeStartupListing.org) + **7 submitted, review-pending** (Lachief, Startup88, Insidr AI, AI Infinity, Dodo Payments, GoodFirms, Startup Alternatives) | memory |
| Verified bugs | 0 | 0 | **Still 0 verified** | bugs.md |

### Wins (evidence attached)

1. **Indexing pressure applied at scale** — 54 accepted requests + fresh
   sitemap resubmission in November; first propagation signal (referring
   sitemap detected on uuid-generator). The pipeline is working; Google's
   indexing pace is the binding constraint, not our submission rate.
2. **Rank fix shipped 30 Nov** (commit `bee15c3`) — reverse-engineered cause:
   indexing bottleneck, no technical defect (robots/sitemap/canonicals clean).
   Fancy-text 24→37 styles (page-1 rivals have 89–300+), attendance
   quick-reference table (75/80/85% safe bunks, formula-verified). Tests
   188/188, build pass, both pages live-200. **Caveat kept: page 1 NOT
   guaranteed — authority still binding; confirm via GSC position movement.**
3. **AP-M15 FAQ thread nearly complete** — 12+ pages taken 4–5→9 FAQs in
   November (merge-pdf, rotate-pdf, heic-to-jpg, qr-code, remove-background,
   mp4-to-mp3, image-compressor, gst-calculator 30 Nov). Each expansion
   verified against source code, not written from claims.
4. **Content-accuracy clean-up as a pattern** — false-engine claims caught
   and fixed in the same thread: merge-pdf "bit-level fidelity", pdf-tools +
   image-compressor "WebAssembly" (both Canvas-only), heic/qr/bg-remover/
   mp4-to-mp3 claim fixes, gst IGST intro fix, UPSC/SSC preset-button fix.
   Same claim class recurring across pages — the FAQ thread is now also the
   accuracy audit.
5. **Dead slugs found via GSC and fixed** — 301 redirects for 6 dead guide
   slugs (29 Nov, commit `75ce44f`) + 7 more (30 Nov, `1a8b989`); heic
   library swapped heic2any→heic-to 1.6.7 (1 Dec, CSP build).
6. **Security posture holds all month** — enforcing CSP, full HSTS+preload,
   XFO DENY, nosniff, Referrer-Policy, Permissions-Policy live-verified
   1 Dec; secrets clean every weekly check; 0 verified bugs for a second
   straight month.

### Losses / honest setbacks

- **Impressions flat for the whole month** (779 → 772, 28d) and **indexed
  pages stuck at 8/96** — 86 commits, 22 new tools, 3 new guides, 54
  indexing requests, and zero measurable search movement. The month proves
  shipping velocity does not move a 5-week-old domain with near-zero
  authority. No fix may claim a ranking effect until GSC shows movement.
- **Batch 4 guides: 0 of 12 shipped** — November's content effort went to
  FAQ depth (AP-M15) and the rank fix instead. Income-tax, QR, bg-remover,
  PDF-tools, CGPA-vs-GPA, BMI-vs-body-fat and the 3 listicles all carry
  forward to December (see content-roadmap.md Batch 5).
- **Brand term "tulyro" still 0 impressions** (last read 8 Nov; no newer
  brand data). No branded search exists yet.
- **Doc drift again:** keyword-map.md listed 31 tools while 53 live (22
  unmapped tool pages found this run); docs cited sitemap 88 while live is
  96. This run maps the 22 pages and updates the counts — the drift
  recurs because mapping happens after shipping bursts.

### What stays open (not losses, just pending)

- S6 (npm audit still 403-blocked — 7th consecutive blocked check since
  14 Oct); H3 (TTS voice check, Sam-side); H5 (ToolPanel state resets,
  needs verified repro); R30 (2FA on GitHub + Vercel, Sam-side); R31
  (demo Short per tool — still 0 shipped).
- 6 PDF-tool indexing retries due 1 Dec (quota hit 30 Nov); 7 directory
  backlink submissions pending review.
- New feature gaps from November SERP sweeps (not committed): image-
  compressor batch upload / HEIC support / clipboard paste ("compress
  image to 20kb" top 5, 30 Nov); epoch µs/ns support (9 Nov); fancy-text
  style-count gap vs rivals (89–300+).
- SGPA cannibalization check: `/calculators/sgpa-calculator/` and
  `/calculators/sgpa-to-cgpa/` both live — primaries distinct on paper
  ("sgpa calculator" vs "sgpa to cgpa"); titles/H1s/metas must be verified
  distinct (see keyword-map.md).
