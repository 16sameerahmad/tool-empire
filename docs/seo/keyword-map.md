# Keyword Map — Tulyro (11 live tool pages)

**Date:** 2026-10-13 · **Rule:** one primary intent per page. No two pages target the same
primary keyword. Volumes are Semrush-modeled **estimates** (see competitor-research.md);
"unknown" means no public source was found — never guessed.

## Map

| Target URL | Primary keyword | Secondary / long-tail terms | Title (≤60 chars) | H1 |
|---|---|---|---|---|
| /calculators/age-calculator/ | age calculator | how old am i, age in days, exact age, birthday calculator, how old am i if born in [year] | Age Calculator — Exact Age in Years, Months & Days | Age Calculator |
| /calculators/emi-calculator/ | emi calculator | emi calculator india, loan emi, emi kaise calculate kare (Hindi query — page is English; no Hindi content claimed) | EMI Calculator — Monthly Loan EMI in ₹, India | EMI Calculator |
| /calculators/mortgage-calculator/ | mortgage calculator | mortgage payment calculator, home loan calculator, monthly mortgage payment | Mortgage Calculator — Monthly Home Loan Payment | Mortgage Calculator |
| /calculators/bmi-calculator/ | bmi calculator | bmi calculator kg, bmi chart, body mass index calculator, bmi calculator feet pounds | BMI Calculator — Body Mass Index, Metric & Imperial | BMI Calculator |
| /calculators/cgpa-to-percentage/ | cgpa to percentage | cgpa to percentage calculator, cgpa to percentage cbse, 8 cgpa in percentage | CGPA to Percentage Calculator (×9.5, CBSE) | CGPA to Percentage |
| /text/word-counter/ | word counter | word count, character counter, reading time calculator, sentence counter | Word Counter — Words, Characters & Reading Time | Word Counter |
| /text/text-to-speech/ | text to speech | text to speech free, read text aloud, tts online, text to voice | Text to Speech — Read Text Aloud in Your Browser | Text to Speech |
| /text/fancy-text-generator/ | fancy text generator | stylish text, fancy fonts for instagram, unicode text, stylish name | Fancy Text Generator — Stylish Unicode Text | Fancy Text Generator |
| /dev/base64-encoder-decoder/ | base64 | base64 decode, base64 encode online, base64 to text, utf-8 base64 | Base64 Encoder / Decoder — Encode & Decode Text | Base64 Encoder/Decoder |
| /tools/invoice-generator/ | invoice generator | free invoice generator, invoice maker, create invoice pdf, bill generator | Invoice Generator — Free, No Watermark, Print PDF | Invoice Generator |
| /fun/fake-text-generator/ | fake text message generator | fake text generator, fake chat maker, fake conversation screenshot | Fake Text Generator — Chat Mockup & Screenshots | Fake Text Generator |

## Meta descriptions

All 11 tool metas are 150–160 characters with a plain CTA ("Try it now", "Try it free",
"no signup"). Hub metas (Calculators, Text) are also 150–160. Legal-page metas are
shorter (about/contact/privacy/terms) — acceptable for non-landing pages.

## Anti-cannibalization rules (from strategy doc §3, enforced)

1. Never target the same primary keyword on two pages.
2. Hub pages target the category term (`calculators`, `text tools`) and link down with
   descriptive anchors; they do not target a tool's primary keyword.
3. FAQ content is page-unique — no templated FAQ copy-paste across pages.
4. **EMI vs Mortgage is the one sanctioned duplicate-engine exception:** same calculation
   engine, different keywords, genuinely different copy (₹/Indian grouping vs $/US
   mortgage language), hreflang en-IN ↔ en-US. No other page pair shares an engine
   without distinct copy.
5. FAQ answers: one expanded 40–60-word definitional answer per tool page (the
   "What is X?" / core-question answer); the other four stay concise.

## 2026-11-01 — Monthly review update (new pages shipped after 2026-10-13)

31 tool pages live (verified via live sitemap.xml 2026-11-01). The 20 new pages get
one primary keyword each, same anti-cannibalization rules. Guides targeting the same
root query are informational companions — the TOOL page is the primary for the
transactional keyword, the GUIDE owns the question form. No two pages share a primary.

| Target URL | Primary keyword | Guide companion (informational) |
|---|---|---|
| /calculators/sip-calculator/ | sip calculator | /guides/sip-vs-lumpsum/ |
| /calculators/swp-calculator/ | swp calculator | /guides/swp-vs-fd-for-retirement-income/ |
| /calculators/lumpsum-calculator/ | lumpsum calculator | /guides/sip-vs-lumpsum/ |
| /calculators/cagr-calculator/ | cagr calculator | /guides/cagr-vs-xirr-in-mutual-funds/ |
| /calculators/ppf-calculator/ | ppf calculator | — (guide gap: PPF guide candidate) |
| /calculators/sgpa-to-cgpa/ | sgpa to cgpa | — (guide gap: SGPA guide candidate) |
| /calculators/gst-calculator/ | gst calculator | /guides/how-to-create-gst-compliant-invoice-india/ |
| /calculators/income-tax-calculator/ | income tax calculator india | — (guide gap: high-intent income-tax guide candidate) |
| /calculators/percentage-calculator/ | percentage calculator | — (guide gap: percentage guide candidate) |
| /calculators/attendance-calculator/ | attendance calculator | /guides/college-75-percent-attendance-rule-explained/ |
| /tools/password-generator/ | password generator | /guides/password-entropy-and-security-guide/ |
| /tools/json-formatter/ | json formatter | /guides/json-formatting-and-validation-guide/ |
| /tools/epoch-converter/ | epoch converter | /guides/unix-epoch-timestamp-guide/ |
| /tools/pdf-tools/ | pdf tools | — (guide gap: PDF tools guide candidate) |
| /tools/qr-code-generator/ | qr code generator | — (guide gap: QR code guide candidate) |
| /tools/image-resizer/ | image resizer | /guides/photo-and-signature-size-guide-for-govt-exams/ |
| /tools/remove-background/ | background remover | — (guide gap: bg-remover guide candidate) |
| /tools/uuid-generator/ | uuid generator | /guides/uuid-v4-vs-v7-which-should-you-use/ |
| /tools/case-converter/ | case converter | /guides/code-naming-conventions-camelcase-snake-case/ |
| /tools/markdown-editor/ | markdown editor | /guides/markdown-cheatsheet-and-formatting-guide/ |

### Re-prioritized opportunities (opportunity × confidence ÷ effort, Nov 2026)

Confidence is LOW wherever no GSC query data exists — only one row has a real GSC
signal (marked). Everything else is opportunity-on-intent + competitor evidence,
labeled as such.

| Priority | Target | Why (evidence) | Confidence |
|---|---|---|---|
| 1 | "how to calculate emi manually" → EMI guide | **Real GSC:** 1 impression, pos 74 (27 Oct) — genuine near-miss. Add/strengthen FAQ answer, one contextual internal link. | **High (real GSC data)** |
| 2 | "income tax calculator india" → tool + NEW guide | India-specific, high money intent; no guide exists; Indian tax-season seasonality. | Medium (intent + seasonal) |
| 3 | Mortgage affordability (28/36 rule) guide | **DONE 2026-11-09** — guide shipped (commit `b6e75fd`), verified live. Was: competitor-verified pattern (rate.com, usatoday); biggest remaining content gap (R8). | Medium (competitor evidence) |
| 4 | Brand term "tulyro" | 0 impressions (27 Oct). #1 target is achievable fast (zero competition); needs indexing + the pending-logo/linked mentions. | Medium (low competition) |
| 5 | "pdf tools", "qr code generator", "background remover" | Zero-guide coverage today; strong transactional intent; guides requested-indexing 30 Oct. | Low (no GSC data) |
| 6 | SGPA/PPF/Percentage guides | Fills thin coverage; lower intent than money calculators. | Low |

### Cannibalization check (2026-11-01)

- EMI vs Mortgage: still the only sanctioned pair (distinct keywords, distinct copy, hreflang).
- SIP vs Lumpsum vs SWP vs CAGR: four pages, four primary keywords, four distinct
  calculators — no shared primary. The two guides (`sip-vs-lumpsum`,
  `cagr-vs-xirr-in-mutual-funds`) are informational; no primary-keyword overlap.
- Guides vs tool pages: checked — no guide's target query matches a tool page's
  primary keyword; question-form vs transactional split holds.
- 301 redirects (commit `79d67a5`) consolidated legacy `/tools/<slug>` URLs into
  cluster URLs — reduces, not creates, duplication risk.

## Gaps / next keyword work (not in this pass)

- **CGPA + EMI (India):** no India-specific volume data. When GSC is live, use real
  query data instead of modeled estimates.
- **Long-tail coverage:** who/what/when/where/why/how variants are partially covered by
  FAQs. A guides/blog layer (e.g. "how to calculate EMI by hand") is the honest way to
  grow long-tail — not thin doorway pages.
- **Future tools:** keyword mapping for batch 2+ lives in the 102-opportunities xlsx;
  map each new page before building it, same one-primary-keyword rule.

## 2026-12-01 — Monthly review update (22 tool pages mapped)

Live sitemap 96 URLs (verified 2026-12-01): 53 tool pages (58 tool-cluster
routes incl. 5 hubs) + 32 guides + 6 other pages. The 22 tool pages below
shipped after the 1 Nov mapping and had no keyword-map row — each gets one
primary keyword here, same anti-cannibalization rules. No two pages share a
primary. Confidence is LOW wherever no GSC query data exists — only the rows
marked "real GSC" have live data.

| Target URL | Primary keyword | Note |
|---|---|---|
| /calculators/fuel-cost-calculator/ | fuel cost calculator | New Nov tool; formulas verified in weekly run 16 Nov |
| /calculators/gratuity-calculator/ | gratuity calculator | New Nov tool; 15/26 formula + ₹20L cap verified 16 Nov |
| /calculators/sgpa-calculator/ | sgpa calculator | See cannibalization check below — distinct from sgpa-to-cgpa |
| /calculators/sleep-calculator/ | sleep calculator | New Nov tool |
| /dev/hash-generator/ | hash generator | New Nov tool |
| /dev/json-to-csv-converter/ | json to csv | New Nov tool |
| /tools/barcode-generator/ | barcode generator | New Nov tool |
| /tools/compress-pdf/ | compress pdf | PDF family — distinct primary per single-purpose page |
| /tools/heic-to-jpg/ | heic to jpg | Library swapped heic2any→heic-to 1.6.7 (1 Dec) |
| /tools/image-compressor/ | compress image to 20kb | SERP evidence 30 Nov: top 5 show batch upload, HEIC, clipboard paste — feature gaps, not committed |
| /tools/image-converter/ | image converter | Generic converter; watch overlap vs format-specific pages |
| /tools/image-to-pdf/ | image to pdf | PDF family |
| /tools/jpg-to-pdf/ | jpg to pdf | PDF family |
| /tools/jpg-to-png/ | jpg to png | Format pair with png-to-jpg — distinct primaries |
| /tools/merge-pdf/ | merge pdf | PDF family |
| /tools/mp4-to-mp3/ | mp4 to mp3 | New Nov tool |
| /tools/pdf-to-image/ | pdf to image | PDF family |
| /tools/pdf-to-jpg/ | pdf to jpg | Indexing requested 30 Nov (accepted); 6 sibling PDF pages retry 1 Dec |
| /tools/pdf-to-word/ | pdf to word | PDF family |
| /tools/png-to-jpg/ | png to jpg | Format pair with jpg-to-png — distinct primaries |
| /tools/rotate-pdf/ | rotate pdf | PDF family |
| /tools/split-pdf/ | split pdf | PDF family |

### Re-prioritized opportunities (Dec 2026 — supersedes Nov list)

| Priority | Target | Why (evidence) | Confidence |
|---|---|---|---|
| 1 | attendance calculator → tool page | **Real GSC (25 Nov read):** 12 impressions, pos 17.7 — nearest page 1 of any query. Quick-reference table shipped 30 Nov (`bee15c3`); confirm movement in next GSC read before further action. | **High (real GSC data)** |
| 2 | "how to calculate emi manually" → EMI guide | **Real GSC (27 Oct):** 1 impression, pos 74 — genuine near-miss, but no fresher data; support with FAQ answer + one contextual internal link. | Medium (stale GSC) |
| 3 | unix timestamp → epoch tool + guide | **Real GSC (25 Nov read):** 33 impressions @ pos 59.2 — top query by impressions, deep page 6. Support via FAQ/internal link; do not chase with a new page. | Medium (real GSC) |
| 4 | fancy text generator → tool page | **Competitor evidence (30 Nov):** 37 styles live; page-1 rivals have 89–300+. Style-count gap remains the visible deficit; guide candidate (Batch 5 D8). | Medium (competitor evidence) |
| 5 | "compress image to 20kb" → image-compressor | **SERP evidence (30 Nov):** top 5 show batch upload (up to 30 images, ZIP), HEIC support, clipboard paste, worked examples + exam tables. Tulyro single-file, JPG-only, no batch. Feature candidates — need Sam's build decision, not committed. | Medium (competitor evidence) |
| 6 | Brand term "tulyro" | 0 impressions (last read 8 Nov; no newer brand data). #1 target achievable fast (zero competition); needs indexing + the pending directory mentions. | Medium (low competition) |
| 7 | "income tax calculator india" → tool + NEW guide | India-specific, high money intent; no guide exists (Batch 4 N1 unshipped, now Batch 5 D1). | Medium (intent) |
| 8 | "pdf tools", "qr code generator", "background remover" guides | Zero-guide coverage today; strong transactional intent. Batch 5 D2–D3. | Low (no GSC data) |
| — | Mortgage affordability (28/36 rule) | **DONE 2026-11-09** — removed from open priorities (was Nov #3). | — |

### Cannibalization check (2026-12-01)

- **SGPA pair — OPEN CHECK:** `/calculators/sgpa-calculator/` and
  `/calculators/sgpa-to-cgpa/` both live. Primaries are distinct on paper
  ("sgpa calculator" vs "sgpa to cgpa"), but titles/H1s/metas must be
  verified distinct — if both pages read as converters, merge or
  differentiate before either can rank. Check in next weekly run.
- **PDF family (9 single-purpose pages + hub):** merge/split/rotate/compress/
  pdf-to-jpg/jpg-to-pdf/pdf-to-image/pdf-to-word/image-to-pdf — one primary
  each, no shared primary. Hub `/tools/pdf-tools/` targets the category term
  "pdf tools" only. No cannibalization found.
- **Image converters:** jpg-to-png / png-to-jpg / heic-to-jpg (format-pair
  primaries) vs generic `/tools/image-converter/` ("image converter") —
  distinct primaries; watch that the generic page does not absorb the
  format-pair queries in copy. No action now.
- EMI vs Mortgage: still the only sanctioned pair (distinct keywords,
  distinct copy, hreflang). SIP vs Lumpsum vs SWP vs CAGR: unchanged, no
  shared primary.
- Guides vs tool pages: checked — no guide's target query matches a tool
  page's primary keyword; question-form vs transactional split holds.

- **CGPA + EMI (India):** no India-specific volume data. When GSC is live, use real
  query data instead of modeled estimates.
- **Long-tail coverage:** who/what/when/where/why/how variants are partially covered by
  FAQs. A guides/blog layer (e.g. "how to calculate EMI by hand") is the honest way to
  grow long-tail — not thin doorway pages.
- **Future tools:** keyword mapping for batch 2+ lives in the 102-opportunities xlsx;
  map each new page before building it, same one-primary-keyword rule.
