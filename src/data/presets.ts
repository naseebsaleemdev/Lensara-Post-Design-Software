import type { CarouselSlide, LayoutId, PostContent } from "../types/post";

export interface CampaignPreset {
  id: string;
  label: string;
  recommendedLayout: LayoutId;
  content: PostContent;
}

export const DEFAULT_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: "slide-1",
    badge: "LENSARA 24/7 SECURITY GUIDE",
    headline: "5 STEPS TO PROTECT YOUR BUSINESS",
    body: "Stop reacting after theft happens. Follow this remote monitoring checklist built for US gas stations, retail stores, and warehouses.",
    bullets: ["Live human operators 24/7", "Instant intruder deterrence"],
    visualId: "char-entrance",
    templateStyle: "cover-scene",
  },
  {
    id: "slide-2",
    badge: "STEP 01",
    headline: "ELIMINATE ENTRY BLIND SPOTS",
    body: "Cover pumps, registers, and back alleys with overlapping HD angles so nobody slips past unrecorded.",
    bullets: ["Forecourt & entry coverage", "Night vision perimeter check"],
    visualId: "char-cutout",
    templateStyle: "tip-cutout",
  },
  {
    id: "slide-3",
    badge: "STEP 02",
    headline: "CONNECT TO LIVE OPERATORS",
    body: "Motion sensors trigger alerts only after damage is done. Real humans verify threats in seconds.",
    bullets: ["Instant suspicious activity alerts", "Voice-down deterrence support"],
    visualId: "char-cutout",
    templateStyle: "tip-split",
  },
  {
    id: "slide-4",
    badge: "STEP 03",
    headline: "DAILY & WEEKLY AUDIT LOGS",
    body: "Get timestamped opening, closing, and cash-handling reports delivered straight to management.",
    bullets: ["Morning shift summaries", "Encrypted cloud footage backup"],
    visualId: "char-cutout",
    templateStyle: "tip-monitor",
  },
  {
    id: "slide-5",
    badge: "LIMITED US & GLOBAL OFFER",
    headline: "START YOUR 5-DAY FREE TRIAL",
    body: "Test Lensara Security live on your existing cameras with zero long-term contracts.",
    bullets: ["No hardware swap required", "24/7 US & Global monitoring"],
    visualId: "char-control-room",
    templateStyle: "cta-closing",
  },
];

export const DEFAULT_POST_CONTENT: PostContent = {
  kicker: "24/7 Live Protection",
  headline: "5 STEPS TO PROTECT YOUR BUSINESS",
  subheadline: "FOR GAS STATIONS, STORES & WAREHOUSES",
  description:
    "Protect your business across the US & globally with real-time human CCTV monitoring and instant alerts.",
  servicesHeader: "OUR SERVICES",
  services: [
    "Instant suspicious activity alerts",
    "Indoor & outdoor surveillance",
    "Daily & weekly activity reports",
    "Secure encrypted live access",
    "Night vision & motion detection",
    "Cloud backup of key footage",
  ],
  ctaLabel: "5-DAY FREE TRIAL",
  phone: "+1 (307) 500-1473",
  email: "Lensarasecurity@gmail.com",
  website: "www.lensarasecurity.com",
  locationBadge: "US & Global Coverage",
  carouselSlides: DEFAULT_CAROUSEL_SLIDES,
};

export const CAMPAIGN_PRESETS: CampaignPreset[] = [
  {
    id: "5-steps-security",
    label: "5 Steps to Protect Business",
    recommendedLayout: "char-editorial-scene",
    content: {
      ...DEFAULT_POST_CONTENT,
      kicker: "Business Security Guide",
      headline: "5 STEPS TO PROTECT YOUR BUSINESS",
      subheadline: "THAT MOST OWNERS MISS AT NIGHT",
      description:
        "Upgrade existing cameras into a live 24/7 monitored shield with trained operators watching every zone.",
      ctaLabel: "5-DAY FREE TRIAL",
      carouselSlides: DEFAULT_CAROUSEL_SLIDES,
    },
  },
  {
    id: "gas-stations",
    label: "Gas Stations & C-Stores",
    recommendedLayout: "char-cutout-spotlight",
    content: {
      ...DEFAULT_POST_CONTENT,
      kicker: "24/7 Remote Monitoring",
      headline: "STOP FORECOURT & POS LOSS",
      subheadline: "FOR GAS STATIONS & CONVENIENCE STORES",
      description:
        "Protect fuel pumps, registers, and overnight shifts across the US with live human CCTV operators.",
      ctaLabel: "5-DAY FREE TRIAL",
      carouselSlides: [
        {
          id: "gs-1",
          badge: "GAS STATION SECURITY",
          headline: "PROTECT NIGHT SHIFTS & PUMPS",
          body: "Overnight theft and loitering hurt margins fast. See how 24/7 live monitoring protects every shift.",
          bullets: ["Register & pump oversight", "Live operator intervention"],
          visualId: "char-entrance",
          templateStyle: "cover-scene",
        },
        {
          id: "gs-2",
          badge: "ZONE 01",
          headline: "WATCH REGISTERS & SAFES LIVE",
          body: "Real-time monitoring deters internal shrinkage and keeps night clerks confident.",
          bullets: ["POS transaction visibility", "Instant manager escalation"],
          visualId: "char-cutout",
          templateStyle: "tip-cutout",
        },
        {
          id: "gs-3",
          badge: "ZONE 02",
          headline: "FORECOURT & LOT DETERRENCE",
          body: "Spot suspicious loitering at pumps before trouble enters your store doors.",
          bullets: ["After-hours perimeter check", "24/7 live dispatch alerts"],
          visualId: "char-cutout",
          templateStyle: "tip-split",
        },
        {
          id: "gs-4",
          badge: "ZONE 03",
          headline: "SHIFT AUDIT & CLIP BACKUP",
          body: "Wake up to clean morning incident reports with encrypted cloud clips ready.",
          bullets: ["Daily shift reports", "Secure cloud archive"],
          visualId: "char-cutout",
          templateStyle: "tip-monitor",
        },
        {
          id: "gs-5",
          badge: "TRY LENSARA LIVE",
          headline: "5-DAY FREE STORE MONITORING",
          body: "Connect your current DVR or NVR cameras in hours with zero upfront hardware fees.",
          bullets: ["Works with existing cameras", "US & Global 24/7 ops center"],
          visualId: "char-control-room",
          templateStyle: "cta-closing",
        },
      ],
    },
  },
  {
    id: "warehouses",
    label: "Warehouses & Logistics",
    recommendedLayout: "char-split-showcase",
    content: {
      ...DEFAULT_POST_CONTENT,
      kicker: "Perimeter Watch",
      headline: "WAREHOUSE SECURITY",
      subheadline: "LOADING BAYS, INVENTORY & YARD COVERAGE",
      description:
        "Eliminate blind spots and after-hours shrinkage with live operator intervention and daily audit logs.",
      services: [
        "24/7 Live Operator Dispatch",
        "Loading Dock Gate Checks",
        "Suspicious Loitering Alerts",
        "Daily & Weekly Shift Reports",
        "Encrypted Cloud Archive",
        "Multi-Site US Access",
      ],
      ctaLabel: "BOOK FREE AUDIT",
      carouselSlides: [
        {
          id: "wh-1",
          badge: "WAREHOUSE SURVEILLANCE",
          headline: "SECURE EVERY DOCK & PALLET",
          body: "Large yards and loading bays need proactive eyes—not passive recordings after inventory disappears.",
          bullets: ["Loading bay gate tracking", "24/7 remote guard team"],
          visualId: "char-warehouse",
          templateStyle: "cover-scene",
        },
        {
          id: "wh-2",
          badge: "STEP 01",
          headline: "LOCK DOWN AFTER-HOURS GATES",
          body: "Operators verify every truck arrival and flag unauthorized perimeter movement immediately.",
          bullets: ["Yard fence line detection", "Instant intrusion alerts"],
          visualId: "char-cutout",
          templateStyle: "tip-cutout",
        },
        {
          id: "wh-3",
          badge: "STEP 02",
          headline: "HIGH-VALUE RACK OVERSIGHT",
          body: "Monitor packing aisles and shipping doors live to cut inventory shrinkage.",
          bullets: ["Indoor aisle monitoring", "Real-time incident logs"],
          visualId: "char-cutout",
          templateStyle: "tip-split",
        },
        {
          id: "wh-4",
          badge: "STEP 03",
          headline: "MULTI-SITE REMOTE ACCESS",
          body: "Review all US facilities from one encrypted portal with weekly executive summaries.",
          bullets: ["Unified multi-warehouse view", "Cloud backup retention"],
          visualId: "char-cutout",
          templateStyle: "tip-monitor",
        },
        {
          id: "wh-5",
          badge: "START FREE AUDIT",
          headline: "BOOK YOUR 5-DAY FREE TRIAL",
          body: "Upgrade warehouse security for a fraction of physical guard costs.",
          bullets: ["Zero hardware lock-in", "24/7 human monitoring"],
          visualId: "char-control-room",
          templateStyle: "cta-closing",
        },
      ],
    },
  },
  {
    id: "stop-theft",
    label: "Unmonitored vs Protected",
    recommendedLayout: "compare-value",
    content: {
      ...DEFAULT_POST_CONTENT,
      kicker: "Why Remote Guarding?",
      headline: "STOP THEFT LIVE",
      subheadline: "UPGRADE EXISTING CAMERAS TO 24/7 WATCH",
      description:
        "Stop checking footage after a loss happens. Our operators watch your feeds live and act in real time.",
      services: [
        "Real-time intruder intervention",
        "Live 24/7 US & Global operators",
        "Full shift incident reporting",
        "Encrypted cloud footage backup",
      ],
      ctaLabel: "5-DAY FREE TRIAL",
    },
  },
];
