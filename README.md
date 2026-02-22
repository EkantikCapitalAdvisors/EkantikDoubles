# ⚙ The Doubling Engine | Ekantik Capital Advisors

**Brand:** Ekantik Capital Advisors LLC  
**Tagline:** Stop picking jobs. Pick mechanisms.  
**Design System:** Exact match to `dashboard.ekantikcapital.com` — Navy `#0a1628`, Gold `#d4af37`, Playfair Display + Inter, Tailwind CSS, ECharts, Font Awesome.

---

## 🚀 Entry Points

| Path | Description |
|------|-------------|
| `index.html` | Full landing page |
| `index.html#proof` | Data-backed proof + profile table |
| `index.html#laws` | Two Laws doctrine |
| `index.html#calculators` | 4 interactive calculators |
| `index.html#mechanisms` | Case cards + fund paradigm |
| `index.html#build-edge` | 30-day action plan + CTAs |
| `index.html#faq` | FAQ + trust bar |

**Live EC Links embedded:**
- Cash Flow Strategy → `cashflow.ekantikcapital.com`
- Live Edge Dashboard → `dashboard.ekantikcapital.com`
- Principal Protection → `founding.ekantikcapital.com`

---

## ✅ What's Built

### Design & Brand
- [x] **Exact Ekantik Capital brand** — `#0a1628` navy, `#d4af37` gold, Playfair Display headings
- [x] **Identical header** to EC dashboard (ECA logo badge, nav tabs, CTA)
- [x] **Educational disclosure bar** (amber, matches EC style)
- [x] **EC card system** (`ec-card`, `ec-card-soft`, `btn-gold`, `btn-outline-gold`)
- [x] **Floating scroll progress bar** (gold gradient, matches EC)
- [x] Renaissance / D.E. Shaw / Princeton-Newport paradigm cards (exact EC style from dashboard)

### Calculators (4 of 4)
- [x] **Calc 1:** Doubling Potential — ECharts log-scale chart, step-change toggle, doubling rung markers
- [x] **Calc 2:** Structural Edge Scorecard — 10 sliders, animated SVG ring, edge type, top 3 upgrades
- [x] **Calc 3:** Choice Awareness Simulator — ECharts comparison curves, savings toggle, portfolio projection, stats table
- [x] **Calc 4:** Skill-to-Doubling ROI — EV, payback, ROI%, hourly EV, doubling-rung verdict

### Diagrams (4 of 4 — SVG, white card on dark background)
- [x] Wage Curve vs Step-Change Curve
- [x] The 4 Step-Change Mechanisms hub
- [x] Structural Edge Flywheel (7-node circular)
- [x] Conscious Choice Map (Default vs Designed)

### Data & Content
- [x] 5 Top Doubling Profile cards (desktop table + mobile cards)
- [x] 5 Mechanism-first case cards
- [x] 6 FAQ accordion items
- [x] Source citation + BLS caveat + percentile ≠ outcome disclaimer
- [x] Fund comparison (Renaissance, Princeton-Newport, D.E. Shaw) — exact match to EC dashboard style

### Interactive
- [x] Sticky Live Results Panel (Multiple, Doublings, CAGR, Yrs/Doubling, Edge Score)
- [x] "Try Example" buttons: PE, MD, SWE, HF, DDS
- [x] Share My Result modal (Canvas render, download PNG, copy link)
- [x] Blueprint email form (demo mode — wire to your ESP)
- [x] Mobile hamburger nav
- [x] Intersection entrance animations
- [x] Scroll progress bar

---

## 📁 Files

```
index.html       ← Full landing page (Tailwind + ECharts via CDN)
js/
  data.js        ← All editable content (profiles, edge dims, cases, FAQs)
  ec-main.js     ← All logic, charts, diagrams, components
README.md
```

---

## ✏️ Where to Edit

### Profiles / "Try Example" data
**File:** `js/data.js` → `PROFILES` array
```js
{ id: 'pe', title: 'Private Equity', low: 330000, high: 8130000, ... }
```

### Edge Scorecard Dimensions
**File:** `js/data.js` → `EDGE_DIMENSIONS` array  
Each entry: `label`, `sublabel`, `tip` (tooltip), `upgrade` (top-3 suggestion)

### Case Cards (Mechanisms section)
**File:** `js/data.js` → `CASE_CARDS` array

### FAQ
**File:** `js/data.js` → `FAQ_DATA` array

### "Book Strategy Call" link
**File:** `index.html` — search for `Book Strategy Call` → replace `href="#"`

### Blueprint email form
**File:** `js/ec-main.js` → `initBlueprintForm()` — replace the success block with your ESP API call

### Social links
**File:** `index.html` → footer section → replace `href="#"` on Twitter/LinkedIn

---

## 📐 Formulas

| Formula | Expression |
|---------|-----------|
| Multiple | `High / Low` |
| Doublings | `log₂(High / Low)` |
| Implied 40yr CAGR | `(High/Low)^(1/40) − 1` |
| Yrs per Doubling | `40 / Doublings` |

---

## ⚠️ Disclaimer (embedded on page)

Educational use only · Not financial/medical/legal/career advice · Percentiles ≠ guaranteed individual outcomes · BLS wages often exclude equity, carry, and non-wage compensation · Past patterns do not predict future results.

**Source:** *Salary Doubling Potential Across Careers in the United States* (report) · BLS OEWS · Industry surveys.
