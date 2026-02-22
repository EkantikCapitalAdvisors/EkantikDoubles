/* ═══════════════════════════════════════════════════════════
   DATA.JS — All editable content, formulas, and examples
   Edit this file to change examples, profiles, case cards, FAQs
═══════════════════════════════════════════════════════════ */

// ── CORE MATH FUNCTIONS ──────────────────────────────────
const DoublingMath = {
  multiple:    (high, low) => high / low,
  doublings:   (high, low) => Math.log2(high / low),
  cagr:        (high, low, years) => Math.pow(high / low, 1 / years) - 1,
  yrsPerDoubling: (high, low, years) => years / Math.log2(high / low),
  futureValue: (start, rate, years) => start * Math.pow(1 + rate, years),
};

// ── REPORT PROFILES (editable) ───────────────────────────
// Source: "Salary Doubling Potential Across Careers in the United States"
// BLS OES + industry comp data. Wages may exclude equity/carry/non-wage comp.
const PROFILES = [
  {
    id: 'pe',
    rank: '#1',
    title: 'Private Equity',
    subtitle: 'Salary-equivalent',
    low:  330000,   // $0.33M
    high: 8130000,  // $8.13M
    note: 'Includes carried interest estimates. BLS wages exclude carry.',
    horizon: 40,
  },
  {
    id: 'physician',
    rank: '#2',
    title: 'Physicians',
    subtitle: 'PGY-1 → Neurosurgery',
    low:  68000,    // PGY-1 resident
    high: 749000,   // Neurosurgery avg
    note: 'Resident wages + peak specialty. Excludes private-practice equity.',
    horizon: 40,
  },
  {
    id: 'swe',
    rank: '#3',
    title: 'Software Engineers',
    subtitle: 'Entry → Senior/Staff',
    low:  193000,   // Entry TC FAANG-adjacent
    high: 1980000,  // Staff/principal TC
    note: 'Total comp including RSUs. BLS wages often exclude equity.',
    horizon: 40,
  },
  {
    id: 'hf',
    rank: '#4',
    title: 'Hedge Fund Professionals',
    subtitle: 'Junior → Senior PM',
    low:  228000,
    high: 2100000,
    note: 'Base + bonus. Excludes fund economics/ownership.',
    horizon: 40,
  },
  {
    id: 'dentist',
    rank: '#5',
    title: 'Dentists',
    subtitle: 'Net income range',
    low:  207980,   // BLS median-adjacent
    high: 338900,   // Top earners
    note: 'BLS net income. Excludes practice equity / DSO buyout value.',
    horizon: 40,
  },
];

// ── COMPUTED PROFILE STATS ───────────────────────────────
PROFILES.forEach(p => {
  p.multiple   = DoublingMath.multiple(p.high, p.low);
  p.doublings  = DoublingMath.doublings(p.high, p.low);
  p.cagr       = DoublingMath.cagr(p.high, p.low, p.horizon);
  p.ypd        = DoublingMath.yrsPerDoubling(p.high, p.low, p.horizon);
});

// ── EDGE DIMENSIONS (Calc 2) ─────────────────────────────
const EDGE_DIMENSIONS = [
  {
    id: 'scalability',
    label: 'Scalability of payoff',
    sublabel: 'Not tied to hours',
    tip: 'Does your output scale without proportional time input? (ownership, IP, systems)',
    upgrade: 'Identify one output that could be productized or delegated this quarter.',
  },
  {
    id: 'stepchange',
    label: 'Step-change mechanism',
    sublabel: 'Equity / ownership / performance pay',
    tip: 'Do you have equity, carry, commission, or profit share that creates non-linear jumps?',
    upgrade: 'Negotiate an equity or performance-pay component into your next deal/role.',
  },
  {
    id: 'distribution',
    label: 'Distribution advantage',
    sublabel: 'Audience / channel / sales',
    tip: 'Do you control a channel, audience, or relationships that others cannot easily replicate?',
    upgrade: 'Build one owned distribution asset this month (list, referral network, content).',
  },
  {
    id: 'credential',
    label: 'Credential gate',
    sublabel: 'License / cert that raises pay band',
    tip: 'Do you hold a credential that legally or practically restricts supply and raises your floor?',
    upgrade: 'Research the highest-leverage credential in your field. Map the acquisition path.',
  },
  {
    id: 'asset',
    label: 'Asset control',
    sublabel: 'Book of business / IP / platform',
    tip: 'Do you own assets that generate value independent of your daily effort?',
    upgrade: 'Document and formalize ownership of any IP, clients, or systems you\'ve built.',
  },
  {
    id: 'defensibility',
    label: 'Defensibility',
    sublabel: 'Switching costs / specialization',
    tip: 'How costly is it for clients/employers to replace you? Higher cost = higher edge.',
    upgrade: 'Deepen one specialty to the point of being the obvious choice in your niche.',
  },
  {
    id: 'repeatability',
    label: 'Repeatability',
    sublabel: 'System > talent',
    tip: 'Can your best results be systematized and reproduced without extraordinary effort each time?',
    upgrade: 'Document your most valuable process. Build a repeatable delivery system.',
  },
  {
    id: 'speed',
    label: 'Speed to proof',
    sublabel: 'How fast results validate',
    tip: 'How quickly can you generate evidence of your value? Fast proof cycles = faster negotiating leverage.',
    upgrade: 'Identify the shortest path to a measurable, shareable proof point. Execute it.',
  },
  {
    id: 'downside',
    label: 'Downside control',
    sublabel: 'Risk bounded',
    tip: 'Are your risks bounded? Compounding breaks when you lose everything. Protect the floor.',
    upgrade: 'Map your top 3 downside risks. Install one protective mechanism (diversification, insurance, contract).',
  },
  {
    id: 'optionality',
    label: 'Optionality',
    sublabel: 'Unlocks new paths',
    tip: 'Does your current path unlock adjacent opportunities, or does it narrow your options over time?',
    upgrade: 'List 3 paths your current skill/credential unlocks. Pick the highest-value and map a transition.',
  },
];

// Edge type thresholds — each tier maps to a real-world doubling range
// based on the Prob/Payoff matrix. A score tells you WHICH QUADRANT you are in
// and therefore the EXPECTED doubling range achievable with that mechanism quality.
const EDGE_TYPES = [
  {
    min: 0, max: 20,
    label: 'Wage Track',
    color: '#9ca3af',
    quadrant: 'High Prob / Low Payoff',
    projectedDoublings: { low: 0.5, high: 1.5 },
    desc: 'Trading time for money. No step-change mechanism present. Income ceiling is set by hours available.',
    message: 'Your path sits in the High Probability / Low Payoff quadrant. The mechanism is missing — not the effort.',
    action: 'Install one step-change mechanism: negotiate equity, buy a credential gate, or build a performance-pay structure.',
  },
  {
    min: 20, max: 40,
    label: 'Credential Track',
    color: '#ffb800',
    quadrant: 'High Prob / Low-Mid Payoff',
    projectedDoublings: { low: 1.0, high: 2.5 },
    desc: 'A credential or specialisation creates a supply floor. Still capped without ownership or equity.',
    message: 'Your credential raises the floor but not the ceiling. You need one ownership or equity layer to unlock the next doubling.',
    action: 'Add an ownership layer on top of your credential: private practice, consulting firm, or equity comp negotiation.',
  },
  {
    min: 40, max: 60,
    label: 'Performance Track',
    color: '#6c63ff',
    quadrant: 'Transitioning → High Prob / High Payoff',
    projectedDoublings: { low: 2.0, high: 3.5 },
    desc: 'Performance pay or commission creates non-linear income events. Step-change possible but not yet systematic.',
    message: 'You have a performance mechanism — this is the bridge between Low Payoff and High Payoff. Systematise it and add volume.',
    action: 'Convert your performance wins into a repeatable system. Add distribution or asset control to lock in the compounding.',
  },
  {
    min: 60, max: 80,
    label: 'Ownership Track',
    color: '#00d4aa',
    quadrant: 'High Prob / High Payoff',
    projectedDoublings: { low: 3.0, high: 4.5 },
    desc: 'Ownership or equity economics active. Income compounds on asset value, not hours. Multiple doublings achievable.',
    message: 'You are in the High Probability / High Payoff quadrant. Your mechanism is producing structural compounding.',
    action: 'Protect the floor (downside control), increase volume, and stack a second mechanism layer.',
  },
  {
    min: 80, max: 101,
    label: 'Structural Edge Track',
    color: '#d4af37',
    quadrant: 'High Prob / High Payoff — Elite',
    projectedDoublings: { low: 4.0, high: 6.0 },
    desc: 'Multiple compounding mechanisms active simultaneously. Income is largely decoupled from hours. Elite compounding profile.',
    message: 'Elite structural edge. Your mechanisms are compounding independently. This is the profile of the highest-earning quadrant.',
    action: 'Reinvest edge into adjacent mechanisms. Think about legacy wealth structures and portfolio compounding.',
  },
];

// ── EDGE SCORE → PROJECTED DOUBLING FORMULA ─────────────
// The Edge Score converts mechanism quality into an expected doubling range.
// Formula: projectedDoublings = edgeScore/100 × maxDoublings_for_track
// This answers: "If I apply this Edge Score to a well-chosen vehicle,
// how many doublings should I realistically expect over a 40-year horizon?"
function edgeScoreToProjectedDoublings(score) {
  const et = EDGE_TYPES.find(t => score >= t.min && score < t.max) || EDGE_TYPES[0];
  return et.projectedDoublings;
}

// Gap analysis: given actual field doublings and edge score,
// show what the mechanism uplift could unlock
function edgeGapAnalysis(fieldDoublings, edgeScore) {
  const proj = edgeScoreToProjectedDoublings(edgeScore);
  const current = fieldDoublings || 0;
  const potential = proj.high;
  const gap = Math.max(0, potential - current);
  return { current, projLow: proj.low, projHigh: proj.high, gap };
}

// ── CASE CARDS (Matrix-Aligned: High Probability / High Payoff) ──────
// Based on the Probability & Potential Pay-off Matrix framework.
// Every card maps to a path in the HIGH PROB × HIGH PAYOFF quadrant.
const CASE_CARDS = [
  {
    icon: '🧑‍💼',
    title: 'Employee Arbitrage',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Identify where your rare skill is severely undervalued in current market.',
      'Negotiate aggressively or move employer: asymmetric salary jump.',
      'Stack credentials that narrow the talent pool and raise your floor.',
      'Leverage job offers as options — use competing bids to ratchet up.',
      'Repeat every 2–3 yrs: each move compounds the base rate upward.',
    ],
    mechanism: 'Credential Gate + Performance Pay',
    why: 'High probability because the skill already exists. High payoff because markets misprice rare talent — arbitrage is structural, not lucky.',
  },
  {
    icon: '💻',
    title: 'Software Engineering',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Total comp (TC) = base + RSU + bonus — BLS measures only base.',
      'Entry FAANG-adjacent TC: ~$193k. Staff/principal TC: ~$1.98M.',
      'RSUs vest over 4 yrs: equity participation without founding risk.',
      'Pre-IPO equity: low-probability step-change inside a high-prob path.',
      'Skill compounds: each role makes the next negotiation easier.',
    ],
    mechanism: 'Equity Participation + Scalable Output',
    why: 'Software is the only profession where a single engineer\'s output can serve millions simultaneously — that ratio is the payoff engine.',
  },
  {
    icon: '🎲',
    title: 'Probabilistic Edge & Positive Expectancy',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Define a repeatable edge with positive expected value (EV > 0).',
      'Apply Kelly Criterion: size risk to maximise long-run growth, not single wins.',
      'Manageable failures are the price of access — budget for drawdown.',
      'Volume × edge = compounding. The edge doesn\'t need to be large, just consistent.',
      'Renaissance Medallion (66% gross CAGR) used thousands of small edges at scale.',
    ],
    mechanism: 'Systematic Edge + Volume + Risk Discipline',
    why: 'A structural edge applied repeatedly is mathematically guaranteed to compound — regardless of market direction. Probability, not prediction.',
  },
  {
    icon: '📞',
    title: 'Sales Skills',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Master consultative selling: solve problems, don\'t push products.',
      'Move from salary to commission/equity comp as quickly as possible.',
      'Build a book of business: renewals compound without proportional effort.',
      'Top 10% earners in most sales roles make 5–15× the median rep.',
      'Portability: your book and relationships follow you, creating leverage.',
    ],
    mechanism: 'Performance Pay + Asset Control (Book of Business)',
    why: 'Sales converts skill directly into income with no ceiling — the formula is Output → Income, not Hours → Income.',
  },
  {
    icon: '🏘️',
    title: '100+ Door Real Estate Portfolio',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×+',
    path: [
      'Start with a single rental: learn operations, financing, and management.',
      'Each property adds passive cash flow that funds the next acquisition.',
      'BRRRR method (Buy, Rehab, Rent, Refinance, Repeat): recycle capital.',
      'At scale (100+ doors): professional management, institutional financing.',
      'Portfolio equity + cash flow = two compounding streams simultaneously.',
    ],
    mechanism: 'Ownership Economics + Leverage + Scalable Payoff',
    why: 'Real estate is one of the few assets where the bank funds the majority of your investment and the tenant pays down the debt.',
  },
  {
    icon: '🏠',
    title: 'Business Around Assisted Living',
    quadrant: 'High Prob · High Payoff',
    payoff: 'High',
    path: [
      'Operate small residential care homes (6–10 beds): govt-subsidised demand.',
      'Revenue: $3k–$6k per bed per month. 6-bed home = $18k–$36k/mo revenue.',
      'Credential gate: licensing restricts supply and protects the floor.',
      'Systemise: hire a house manager, scale to multiple homes.',
      'High social impact component — occupancy and referrals stay strong.',
    ],
    mechanism: 'Ownership Economics + Credential Gate + Recurring Revenue',
    why: 'Demographic tailwind (aging population) + government-backed demand + supply restriction = structural edge that doesn\'t depend on market cycles.',
  },
  {
    icon: '🎯',
    title: 'Lead Generation Agency',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Build performance-based lead gen in one vertical (e.g., legal, dental, trades).',
      'Charge per lead or per booked appointment — pure output-to-income formula.',
      'One successful client becomes a case study; case study becomes a system.',
      'Systematise delivery, hire media buyers, scale spend and margin together.',
      'Sell the agency or the lead flow itself: an owned distribution asset.',
    ],
    mechanism: 'Performance Pay + Distribution Asset + Scalable Output',
    why: 'Every business needs customers. Owning a predictable lead source gives you leverage over entire industries without owning the underlying service.',
  },
  {
    icon: '📣',
    title: 'Digital Marketing Agency',
    quadrant: 'High Prob · High Payoff',
    payoff: '10×',
    path: [
      'Pick one service (paid ads, SEO, email) and one niche — go deep.',
      'Land first 3 clients with results-based pricing or free pilot.',
      'Deliver documented ROI: this becomes your distribution asset.',
      'Hire specialists once cash flow stabilises; margin expands with scale.',
      'Productise: move from bespoke service to repeatable system with SOPs.',
    ],
    mechanism: 'Scalable Output + Performance Pay + Ownership Economics',
    why: 'A digital agency converts one skill into a system that serves many clients simultaneously — the same leverage ratio as software, without the equity risk.',
  },
];


// ── FAQ DATA ────────────────────────────────────────────
const FAQ_DATA = [
  {
    q: 'Are these outcomes guaranteed?',
    a: '<strong>No.</strong> Percentiles describe cross-sectional distributions—what the range of outcomes looks like across many people at one point in time. They are <em>not</em> individual career trajectories and are <em>not</em> guaranteed. Past compensation patterns do not predict future results. This page is educational only.',
  },
  {
    q: 'Do wages include equity, carry, and non-wage compensation?',
    a: '<strong>Often not.</strong> BLS Occupational Employment and Wage Statistics (OEWS) data captures wages and salaries but typically excludes equity compensation (RSUs, options), carried interest, profit distributions, and many non-wage benefits. This means reported ranges likely <em>understate</em> true total compensation for ownership and equity tracks. The Private Equity and Software Engineer profiles in particular are affected.',
  },
  {
    q: "What if I can't change careers?",
    a: '<strong>You don\'t have to.</strong> Mechanism stacking works within most careers. A physician can add a private practice ownership layer. A salaried employee can negotiate performance pay. A tradesperson can start a side contracting entity. The question is not "what job do I have?" but "what mechanism am I installing?" Use the Edge Scorecard (Calc 2) to find your lowest-scored dimension—that\'s your highest-leverage upgrade.',
  },
  {
    q: "Isn't this risky?",
    a: '<strong>Edge includes downside control by design.</strong> One of the 10 Edge Scorecard dimensions is explicitly "Downside Control." Compounding requires continuity—a single catastrophic loss resets the exponent. The framework intentionally separates upside mechanisms (scalable payoff, step-change) from downside protection (bounded risk, optionality, diversification). High edge score ≠ high risk if downside control is built in.',
  },
  {
    q: "Why 'first principles'?",
    a: '<strong>Design vs. drift.</strong> Most people drift into their income path based on defaults: what their parents did, what their school offered, what employers posted. A first-principles approach asks: "What outcome do I want? What mechanism creates that outcome? What is the minimum structural install to activate that mechanism?" Starting from outcomes and working backward (design) systematically outperforms starting from defaults and hoping forward (drift).',
  },
  {
    q: 'How do I pick my mechanism?',
    a: '<strong>Use the calculators.</strong> Start with Calc 1 to define your high/low range. Use Calc 2 (Edge Scorecard) to identify your weakest dimension—the lowest slider score is your highest-leverage install target. Use Calc 4 to evaluate specific skill investments against ROI. Use Calc 3 to visualize the long-run cost of default vs. designed compounding. The mechanism that fits depends on your current assets, credential position, risk tolerance, and time horizon.',
  },
];

// ── UTILITY: Number formatting ───────────────────────────
function formatCurrency(n, compact = false) {
  if (isNaN(n) || n === null) return '—';
  if (compact) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'k';
    return '$' + n.toFixed(0);
  }
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
function formatPct(n) {
  if (isNaN(n)) return '—';
  return (n * 100).toFixed(1) + '%';
}
function formatNum(n, dec = 2) {
  if (isNaN(n) || !isFinite(n)) return '—';
  return n.toFixed(dec) + '×';
}
function formatDoublings(n) {
  if (isNaN(n) || !isFinite(n)) return '—';
  return n.toFixed(2);
}
function parseCurrency(str) {
  if (typeof str === 'number') return str;
  return parseFloat(String(str).replace(/[$,\s]/g, '')) || 0;
}
function formatInputCurrency(input) {
  const raw = parseCurrency(input.value);
  if (raw > 0) input.value = raw.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
