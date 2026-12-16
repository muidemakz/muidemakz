/**
 * Experience-by-year data that drives the homepage hero.
 * Sourced from Excellent_Makanju_SeniorPD_Resume.pdf (most recent resume).
 * Edit this file (or ask Claude to) whenever a role, project, or tag changes —
 * nothing else in the site needs to change for a content update.
 *
 * Several years have more than one concurrent role (e.g. Traction Apps ran
 * alongside Teesas Education through 2023–2024). Where that happens, the
 * most senior/primary role for that year leads the `company`/`role` string
 * and the rest show up as separate `thumbs` entries and tags.
 *
 * `thumbs[].image` is null until real screenshots are dropped in — they
 * render as plain colour blocks until then.
 */
/**
 * `project`, `stat`/`statLabel` and `lesson` power the wrapped.html year-in-
 * review page. They're editorial highlights (not resume line items), so
 * they haven't gone through the same fact-check as the rest of this file —
 * verify the numbers before treating them as final.
 */
const EXPERIENCE_YEARS = [
  {
    year: 2026,
    company: "OmniRetail (Omnibiz)",
    role: "Senior Product Designer",
    tags: ["Payments UX", "Design Systems", "AI Workflows"],
    project: "Fortnoto",
    stat: "3",
    statLabel: "products under one wallet layer",
    lesson: "The best payment UX is the one nobody has to think about.",
    thumbs: [
      { image: null, label: "OmniRetail / Omnibiz" },
      { image: null, label: "Fortnoto" }
    ]
  },
  {
    year: 2025,
    company: "OmniRetail (Omnibiz)",
    role: "Senior Product Designer",
    tags: ["Wallet & Credit UX", "Multi-Product SSO", "Design Systems"],
    project: "Omnipay SSO",
    stat: "150K+",
    statLabel: "retailers on the ecosystem I design for",
    lesson: "One sign-in decision rippled through every product we owned.",
    thumbs: [
      { image: null, label: "OmniRetail / Omnibiz" },
      { image: null, label: "Omnipay SSO" }
    ]
  },
  {
    year: 2024,
    company: "OmniRetail / Synarktech / Teesas Education",
    role: "Senior Product Designer & Design Manager",
    tags: ["Design Leadership", "AI Product Design", "EdTech"],
    project: "OmniBiz Retailer App",
    stat: "3",
    statLabel: "teams designed for in one year",
    lesson: "Managing designers taught me to defend decisions, not pixels.",
    thumbs: [
      { image: null, label: "OmniBiz Retailer App" },
      { image: null, label: "AlphaBuzz" },
      { image: null, label: "Teesas LMS v2.0" }
    ]
  },
  {
    year: 2023,
    company: "Traction Apps / Teesas Education",
    role: "Senior Product Designer & Lead Product Designer",
    tags: ["Fintech UX", "EMS Platform", "Design Systems"],
    project: "Traction Apps Wallet",
    stat: "$124M+",
    statLabel: "annual NMV on platforms I designed",
    lesson: "Trust is built in the error states, not the happy path.",
    thumbs: [
      { image: null, label: "Traction Apps Wallet" },
      { image: null, label: "Teesas LMS" }
    ]
  },
  {
    year: 2022,
    company: "Fundall / Traction Apps",
    role: "Product Designer & Senior Product Designer",
    tags: ["Fintech", "HRIS Dashboard", "POS & Wallet"],
    project: "Fundall — Loans & Salary Advance",
    stat: "4",
    statLabel: "step human-centered process, set here",
    lesson: "Lending UX is 10% flow and 90% making eligibility legible.",
    thumbs: [
      { image: null, label: "Fundall" },
      { image: null, label: "Traction Apps" }
    ]
  },
  {
    year: 2021,
    company: "Nomba (Formerly Kudi)",
    role: "Creative Designer",
    tags: ["Brand Design", "Agent Banking"],
    project: "Nomba Brand Campaigns",
    stat: "1",
    statLabel: "brand system across agent banking",
    lesson: "Brand work taught me speed; product work taught me consequence.",
    thumbs: [
      { image: null, label: "Nomba Brand Campaigns" }
    ]
  },
  {
    year: 2020,
    company: "Nomba (Formerly Kudi)",
    role: "Creative Designer",
    tags: ["Brand Design", "Go-to-Market"],
    project: "Safari City",
    stat: "2",
    statLabel: "years in creative before going product",
    lesson: "Craft first. Strategy is craft you can explain.",
    thumbs: [
      { image: null, label: "Nomba Brand Campaigns" }
    ]
  }
];

/**
 * Individual projects for the /my-work grid. Powers both the discipline
 * filter pills (categories, matching the Figma Gallery's own taxonomy) and
 * the year filter pills (derived from EXPERIENCE_YEARS).
 *
 * `confirmed: false` = year/category is a best guess from the live site,
 * not verified against the resume — correct these whenever you have the
 * real details, this is a one-file edit.
 */
const PROJECT_CATEGORIES = [
  "UI Design",
  "UX Design",
  "Creative Design",
  "Animation",
  "Presentation",
  "Illustration"
];

// Editorial order: systems and financial UX, then product building and broader work.
// All archive entries remain available through the existing filters and pagination.
// shipped/building/concept describe the work. coming-soon describes case-study
// availability only, not whether the underlying product has shipped.
const PROJECTS = [
  { name: "Omnione Design System", year: 2024, categories: ["UI Design", "Presentation"], image: "images/omnione/omnione-design-system-cover-banner.png", caption: "One Design Language For Four Product Teams", status: "shipped", confirmed: true, link: "omnione.html" },
  { name: "Omni Single Sign-On", year: 2025, categories: ["UX Design", "UI Design"], image: "images/omnione/sso-screens.webp", caption: "One Sign-In For Every Omni Product", status: "shipped", confirmed: true, link: "omni-sso.html" },
  { name: "Omni White-Label Retail Apps", year: 2024, categories: ["UI Design", "UX Design"], image: "images/cinema/omni-white-label-cover.svg", caption: "One Design System, A Branded App For Every Partner", status: "shipped", confirmed: true, link: "omni-white-label.html" },
  { name: "Synarktech Design Lead", year: 2025, categories: ["UX Design", "UI Design"], image: "images/cinema/synarktech-lead-cover.svg", caption: "Leading Design Across Three AI Products", status: "shipped", confirmed: true, link: "synarktech-lead.html" },
  { name: "Fundall", year: 2022, categories: ["UI Design", "UX Design", "Presentation"], image: "videos/fundall/work-opening-frame.webp", caption: "Bringing Salary Advance Into Mobile", motion: "videos/fundall/sign-in-loop.mp4", motionPoster: "videos/fundall/work-opening-frame.webp", status: "shipped", confirmed: true, link: "fundall.html" },
  { name: "Teesas LMS v2.0", year: 2024, categories: ["UI Design", "UX Design"], image: "images/cinema/teesas-laptop-cover.svg", caption: "Four Versions, One Evolving LMS", status: "shipped", confirmed: true, link: "teesaslms.html" },
  { name: "Valideity", year: 2026, categories: ["UI Design", "UX Design"], image: "images/valideity/work-opening-frame.webp", motionFrame: "artifacts/animation/valideity/preview.html?embed=1", caption: "Building The Research Tool I Couldn't Get", status: "building", confirmed: true, link: "valideity-journey.html" },
  { name: "Omnibiz Empty & Preorder States", year: 2024, categories: ["UX Design"], image: "images/cinema/omnibiz-cover.webp", caption: "Making “Not Here Yet” Feel Like A Preorder", status: "shipped", confirmed: true, link: "empty-state.html" },
  { name: "Omnibiz Speech-to-Order", year: 2026, categories: ["UX Design"], image: "images/cinema/speech-to-order-cover.webp", caption: "Telling Retailers Ordering And Support Are Different Things", status: "shipped", confirmed: true, link: "omnibiz-speech-to-order.html" },
  { name: "Moniepoint Verification Status", year: 2026, categories: ["UI Design", "UX Design"], image: "images/cinema/moniepoint-cover.svg", caption: "An Independent Exploration, Tested Before And After", status: "concept", confirmed: true, link: "moniepoint-verification.html" },
  { name: "Sun King Smartphone Marketplace", year: 2026, categories: ["UI Design", "UX Design"], image: "images/sun-king/after-detail.webp", caption: "Read The Page, Rebuild It, Fix It", status: "concept", confirmed: true, link: "sun-king.html" },
  { name: "Nsimbi Chat-First Payments", year: 2026, categories: ["UI Design", "UX Design"], image: "images/nsimbi/card-cover.webp", caption: "Small Design Touches, Original Against Update", status: "concept", confirmed: true, link: "nsimbi-three-purchases.html" },
  { name: "Cancel Flow For Valideity", year: 2026, categories: ["UX Design"], image: "images/cinema/cancel-flow-cover.webp", caption: "Letting People Leave Pro Without A Fight", status: "concept", confirmed: true, link: "cancel-flow.html" },
  { name: "Logo studies", year: 2026, categories: ["Brand Identity", "Creative Design"], image: "images/logo-studies/revisited.webp", caption: "Eight Logos Across Print, Mobile And Merchandise", status: "concept", link: "logo-studies.html" },
  { name: "Kamso to Aksistant", year: 2026, categories: ["UI Design", "Brand Identity"], image: "images/aksistant/waterfront.webp", caption: "A New Name And A Mark That Asks And Answers", status: "shipped", confirmed: true, link: "kamso-assistant.html" },
  { name: "Cardtonic P2P Money Transfer", year: 2026, categories: ["UI Design", "UX Design"], image: "images/cinema/cardtonic-cover.svg", caption: "Sending Money To People, Not Accounts", status: "concept", confirmed: true, link: "cardtonic.html" },
  { name: "Coreloops Documents Filter", year: 2026, categories: ["UI Design", "UX Design"], image: "images/cinema/coreloops-cover.svg", caption: "Making Frequent Filters Easier To Reach", status: "concept", confirmed: true, link: "coreloops.html" },
  { name: "VENX", year: 2025, categories: ["UI Design", "UX Design"], image: "images/cinema/venx-cover.webp", caption: "A Full AI Sales CRM Concept In 24 Hours", status: "concept", confirmed: true, link: "venx.html" },
  { name: "Raven Pay", year: 2024, categories: ["UI Design", "UX Design"], image: "images/cinema/ravenpay-cover.webp", caption: "Making A Banking App Read As Serious, Not Cute", status: "concept", confirmed: true, link: "raven-pay.html" },
  // Unfinished entries now link to an explicitly noindex preview.
  // Keep draft files and their unreviewed content out of the public preview.
  // Only add preview.role/summary/scope from owner-confirmed material.
  { name: "Venda by Fortnoto", year: 2025, categories: ["Brand Identity", "Creative Design"], image: "images/venda/tote.webp", brand: "Venda", caption: "A Creator Product That Needed Its Own Face", confirmed: true, status: "building", link: "venda.html" },
  { name: "OmniBiz Retailer App", year: 2025, categories: ["UI Design", "UX Design"], image: null, brand: "OmniBiz", confirmed: true, status: "coming-soon", slug: "omnibiz-retailer-app" },
  { name: "AlphaBuzz", year: 2024, categories: ["UI Design", "UX Design"], image: null, brand: "AlphaBuzz", confirmed: true, status: "coming-soon", slug: "alphabuzz" },
  { name: "Playhour", year: 2024, categories: ["UI Design", "Animation"], image: null, brand: "Playhour", confirmed: true, status: "coming-soon", slug: "playhour" },
  { name: "Traction Apps Wallet", year: 2023, categories: ["UI Design", "UX Design"], image: null, brand: "Traction Apps", confirmed: true, status: "coming-soon", slug: "traction-wallet" },
  { name: "Traction Apps — Savings & Loan", year: 2023, categories: ["UI Design", "UX Design"], image: null, brand: "Traction Apps", confirmed: true, status: "coming-soon", slug: "traction-savings-loan" },
  { name: "Traction Apps — Ramp Website", year: 2023, categories: ["UI Design", "Presentation"], image: null, brand: "Traction Apps", confirmed: true, status: "coming-soon", slug: "traction-ramp" },
  { name: "Fundall — HR Platform (HRMS/HRPP)", year: 2022, categories: ["UI Design", "UX Design", "Presentation"], image: null, brand: "Fundall", confirmed: true, status: "coming-soon", slug: "fundall-hr" },
  // These three narrow scope descriptions are confirmed in ROADMAP.md's resolved questions.
  { name: "Fundall — V2 Landing Page Relaunch", year: 2022, categories: ["UI Design", "Presentation"], image: null, brand: "Fundall", confirmed: false, status: "coming-soon", slug: "fundall-v2", preview: { summary: "Landing page redesign for Fundall’s V2 relaunch.", scope: ["Landing page redesign"] } },
  { name: "Fundall Brand Campaign", year: 2022, categories: ["Creative Design"], image: null, brand: "Fundall", confirmed: false, status: "coming-soon", slug: "fundall-brand" },
  { name: "Fortnoto — Marketing Studio", year: 2026, categories: ["UI Design", "Presentation"], image: null, brand: "Fortnoto", confirmed: false, status: "coming-soon", slug: "fortnoto-marketing", preview: { summary: "Marketing website work for Fortnoto.", scope: ["Marketing website"] } },
  { name: "Fortnoto Branding & Design System", year: 2026, categories: ["Creative Design", "Presentation"], image: null, brand: "Fortnoto", confirmed: false, status: "coming-soon", slug: "fortnoto-branding", preview: { summary: "Brand identity and design system work for Fortnoto.", scope: ["Brand identity", "Design system"] } },
  { name: "Valideity Branding", year: 2026, categories: ["Creative Design"], image: null, brand: "Valideity", confirmed: false, status: "coming-soon", slug: "valideity-branding" },
  { name: "Nomba Brand Campaigns", year: 2021, categories: ["Creative Design", "Illustration"], image: null, brand: "Nomba", confirmed: true, status: "coming-soon", slug: "nomba-brand" },
  { name: "Crazy Ludo", year: 2021, categories: ["Creative Design", "Animation"], image: null, brand: "Crazy Ludo", confirmed: false, status: "coming-soon", slug: "crazy-ludo" },
  { name: "Safari City", year: 2020, categories: ["Illustration", "Animation"], image: null, brand: "Safari City", confirmed: false, status: "coming-soon", slug: "safari-city" },
];
