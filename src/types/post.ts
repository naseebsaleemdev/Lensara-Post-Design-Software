export type AspectFormat = "ig-square" | "ig-portrait" | "ig-story" | "fb-feed";

export type PostMode = "single" | "carousel";

export type LayoutId =
  | "char-editorial-scene"
  | "char-cutout-spotlight"
  | "char-split-showcase"
  | "multi-feed-wall"
  | "agency-spotlight"
  | "angled-diagonal-pro"
  | "hero-scrim-hook"
  | "compare-value"
  | "bento-mosaic"
  | "circular-portal"
  | "duotone-ribbon"
  | "floating-glass-card"
  | "minimal-swiss-poster";

export type AccentPattern = "auto" | "halftone" | "grid" | "none";

export type LogoStyle = "auto" | "black" | "white";

export type ThemePolarity = "auto" | "light" | "dark";

export type PhotoTone = "natural" | "silver-contrast" | "monochrome";

export type CarouselTemplateStyle =
  | "cover-scene"
  | "tip-cutout"
  | "tip-split"
  | "tip-monitor"
  | "cta-closing";

export interface CarouselSlide {
  id: string;
  badge: string;
  headline: string;
  body: string;
  bullets: string[];
  visualId: string;
  templateStyle: CarouselTemplateStyle;
}

export interface PostContent {
  kicker: string;
  headline: string;
  subheadline: string;
  description: string;
  servicesHeader: string;
  services: string[];
  ctaLabel: string;
  phone: string;
  email: string;
  website: string;
  locationBadge: string;
  carouselSlides: CarouselSlide[];
}

export interface DesignConfig {
  mode: PostMode;
  layoutId: LayoutId;
  aspect: AspectFormat;
  polarity: ThemePolarity;
  logoStyle: LogoStyle;
  accentPattern: AccentPattern;
  photoTone: PhotoTone;
  includeMascot: boolean;
  characterVisualId: string;
  primaryVisualId: string;
  secondaryVisualId: string;
  tertiaryVisualId: string;
  activeSlideIndex: number;
  seed: number;
}

export interface MediaAsset {
  id: string;
  label: string;
  category: "character" | "camera" | "scene" | "custom";
  src: string;
  removeWhiteBg?: boolean;
}

export interface LayoutMeta {
  id: LayoutId;
  name: string;
  category: "3D Character" | "Competitor Ad" | "Agency Dark" | "Studio Light";
  description: string;
}

export const ASPECT_DIMENSIONS: Record<
  AspectFormat,
  { width: number; height: number; label: string; platform: string; ratioText: string }
> = {
  "ig-square": {
    width: 1080,
    height: 1080,
    label: "Square Post (1:1)",
    platform: "Instagram & Facebook",
    ratioText: "1080 × 1080",
  },
  "ig-portrait": {
    width: 1080,
    height: 1350,
    label: "Portrait Post (4:5)",
    platform: "Instagram & Facebook",
    ratioText: "1080 × 1350",
  },
  "ig-story": {
    width: 1080,
    height: 1920,
    label: "Story / Reel Cover (9:16)",
    platform: "Instagram & Facebook",
    ratioText: "1080 × 1920",
  },
  "fb-feed": {
    width: 1200,
    height: 630,
    label: "Facebook Feed (1.91:1)",
    platform: "Facebook Post",
    ratioText: "1200 × 630",
  },
};

export const LAYOUT_CATALOG: LayoutMeta[] = [
  {
    id: "char-editorial-scene",
    name: "3D Mascot Editorial Scene",
    category: "3D Character",
    description:
      "Signature competitor-style post with your 3D specialist inside the control room or doorway, left scrim & bold headline.",
  },
  {
    id: "char-cutout-spotlight",
    name: "3D Mascot Cutout & Checklist",
    category: "3D Character",
    description:
      "Isolated 3D specialist pointing directly at your bold offer headline, checkmarked benefits & CTA dock.",
  },
  {
    id: "char-split-showcase",
    name: "3D Mascot Split Showcase",
    category: "3D Character",
    description:
      "Asymmetric B&W studio split pairing live surveillance feeds with your 3D character presenting key points.",
  },
  {
    id: "multi-feed-wall",
    name: "4-Cam Live Monitor Wall",
    category: "Competitor Ad",
    description:
      "Sleek 2×2 quad-view surveillance monitor showcase with camera labels, bold highlighted hook & CTA.",
  },
  {
    id: "agency-spotlight",
    name: "3D Hardware & Mascot Deck",
    category: "Agency Dark",
    description:
      "Radial studio spotlight behind floating hardware or 3D character over an elevated frosted service deck.",
  },
  {
    id: "angled-diagonal-pro",
    name: "Dynamic Diagonal Slash",
    category: "Competitor Ad",
    description:
      "Bold diagonal monochrome split with studio drop-shadowed subject breaking across the seam.",
  },
  {
    id: "hero-scrim-hook",
    name: "Night Watch Scrim Ad",
    category: "Competitor Ad",
    description:
      "Full-bleed commercial site photo with dramatic dark vignette, inverted highlight text & bottom feature cards.",
  },
  {
    id: "compare-value",
    name: "Unmonitored vs Lensara",
    category: "Competitor Ad",
    description:
      "High-converting B2B comparison post contrasting blind spots against 24/7 human CCTV monitoring.",
  },
  {
    id: "bento-mosaic",
    name: "Commercial Bento Mosaic",
    category: "Studio Light",
    description:
      "Shadowed agency grid pairing live site photo, cutout visual, bold condensed title & numbered perks.",
  },
  {
    id: "circular-portal",
    name: "Optical Lens Portal",
    category: "Studio Light",
    description:
      "Concentric precision lens rings framing your site photography beside crisp checklist & contact dock.",
  },
  {
    id: "duotone-ribbon",
    name: "Studio Ribbon & Cutout",
    category: "Studio Light",
    description:
      "Clean monochrome ribbons with grounded 3D subject shadow, 2-column checklist & solid CTA footer.",
  },
  {
    id: "floating-glass-card",
    name: "Elevated Glass Deck",
    category: "Agency Dark",
    description:
      "Control-room backdrop with floating dark glass card, overlapping visual & bold white CTA button.",
  },
  {
    id: "minimal-swiss-poster",
    name: "Executive Ad Grid",
    category: "Agency Dark",
    description:
      "High-contrast typographic agency ad with vertical rule, boxed capabilities & clean visual inset.",
  },
];
