import type { CarouselSlide } from "../types/post";
import {
  PALETTE,
  type DrawableImage,
  drawCheckCircle,
  drawContainedImage,
  drawCoverImage,
  drawFitHeadline,
  drawHalftoneGrid,
  drawLogoInBox,
  drawMailIcon,
  drawPhoneIcon,
  drawPill,
  drawQuadMonitorWall,
  drawRadialSpotlight,
  drawTechGrid,
  drawWrappedText,
  getPhotoFilter,
} from "./canvasPrimitives";
import type { RenderBundle } from "./renderLayoutsA";

function resolveDark(polarity: "auto" | "light" | "dark", defaultDark: boolean): boolean {
  if (polarity === "dark") return true;
  if (polarity === "light") return false;
  return defaultDark;
}

function getCharacterFilter(tone: RenderBundle["config"]["photoTone"]): string {
  if (tone === "monochrome") return "grayscale(100%) contrast(1.12)";
  return "contrast(1.06) saturate(1.04)";
}

function drawGroundedFloorShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  darkBg: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  grad.addColorStop(0, darkBg ? "rgba(0,0,0,0.68)" : "rgba(9,9,11,0.34)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSlideProgressHeader(
  ctx: CanvasRenderingContext2D,
  slideIdx: number,
  totalSlides: number,
  rightX: number,
  centerY: number,
  fg: string,
  muted: string,
  s: number
) {
  ctx.save();
  const label = `${String(slideIdx + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
  ctx.fillStyle = fg;
  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(label, rightX, centerY - 10 * s);

  const barW = 24 * s;
  const barGap = 6 * s;
  const totalW = totalSlides * barW + (totalSlides - 1) * barGap;
  const startX = rightX - totalW;
  for (let i = 0; i < totalSlides; i++) {
    ctx.fillStyle = i === slideIdx ? fg : muted;
    ctx.globalAlpha = i === slideIdx ? 1 : 0.35;
    ctx.beginPath();
    ctx.roundRect(startX + i * (barW + barGap), centerY + 6 * s, barW, 4 * s, 2 * s);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Character Layout 1: 3D Mascot Editorial Scene
 * Matches competitor @globalcctvms single-post aesthetic: full-bleed 3D character scene on the right,
 * obsidian left scrim, top-left white logo, stacked Oswald headline, white accent rule, description & CTA.
 */
export function renderCharEditorialScene(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, charSceneImg, charCutoutImg } = b;
  const isWide = w > h * 1.2;
  const isStory = h > w * 1.45;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  const scene = charSceneImg || b.secondaryImg || b.primaryImg;

  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  if (scene) {
    drawCoverImage(
      ctx,
      scene,
      0,
      0,
      w,
      h,
      getCharacterFilter(config.photoTone),
      isWide ? 0.22 : 0.28,
      isStory ? 0.84 : 0.62
    );
  } else if (charCutoutImg) {
    drawContainedImage(
      ctx,
      charCutoutImg,
      w * 0.45,
      h * 0.12,
      w * 0.52,
      h * 0.84,
      getCharacterFilter(config.photoTone),
      "right",
      true
    );
  }

  // Deep dramatic left-to-right + bottom readability scrim preserving character vibrance on right
  const hGrad = ctx.createLinearGradient(0, 0, w * 0.82, 0);
  hGrad.addColorStop(0, "rgba(9,9,11,0.94)");
  hGrad.addColorStop(0.42, "rgba(9,9,11,0.82)");
  hGrad.addColorStop(0.65, "rgba(9,9,11,0.24)");
  hGrad.addColorStop(1, "rgba(9,9,11,0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  const bGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  bGrad.addColorStop(0, "rgba(9,9,11,0)");
  bGrad.addColorStop(1, "rgba(9,9,11,0.92)");
  ctx.fillStyle = bGrad;
  ctx.fillRect(0, 0, w, h);

  // Top Header
  drawLogoInBox(ctx, logos, true, config.logoStyle, pad, pad * 0.82, 215 * s, 88 * s, "left");
  drawPill(
    ctx,
    content.locationBadge.toUpperCase(),
    w - pad - 240 * s,
    pad * 0.82 + 22 * s,
    40 * s,
    18 * s,
    "rgba(9,9,11,0.72)",
    PALETTE.pureWhite,
    `600 ${14 * s}px "JetBrains Mono", monospace`,
    "rgba(255,255,255,0.28)"
  );

  // Left Editorial Text Stack
  const colW = isWide ? w * 0.50 : isStory ? w * 0.68 : w * 0.54;
  const startY = isWide ? pad + 112 * s : isStory ? h * 0.22 : h * 0.24;

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.mutedSilver;
  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, startY);

  ctx.fillStyle = PALETTE.pureWhite;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    startY + 34 * s,
    colW,
    isWide ? 62 * s : isStory ? 90 * s : 84 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03,
    true,
    PALETTE.pureWhite,
    PALETTE.obsidian
  );

  // Signature competitor white horizontal rule bar
  const ruleY = head.endY + 18 * s;
  ctx.fillStyle = PALETTE.pureWhite;
  ctx.fillRect(pad, ruleY, Math.min(180 * s, colW * 0.5), 5 * s);

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `700 ${isWide ? 18 * s : 21 * s}px "JetBrains Mono", monospace`;
  const subEnd =
    ruleY +
    22 * s +
    drawWrappedText(ctx, content.subheadline.toUpperCase(), pad, ruleY + 22 * s, colW, 28 * s, 2);

  ctx.fillStyle = PALETTE.alabaster;
  ctx.font = `400 ${isWide ? 18 * s : 22 * s}px "Plus Jakarta Sans", sans-serif`;
  const descEnd =
    subEnd +
    14 * s +
    drawWrappedText(ctx, content.description, pad, subEnd + 14 * s, colW, isWide ? 26 * s : 32 * s, 4);

  if (!isWide && h >= 1080) {
    let sy = descEnd + 24 * s;
    ctx.font = `600 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
    for (let i = 0; i < Math.min(3, content.services.length); i++) {
      drawCheckCircle(ctx, pad + 13 * s, sy + 13 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
      ctx.fillStyle = PALETTE.pureWhite;
      ctx.fillText(content.services[i].slice(0, 30), pad + 36 * s, sy);
      sy += 46 * s;
    }
  }

  // Bottom Grounded Offer + Contact Bar
  const footY = h - pad - 56 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    54 * s,
    28 * s,
    PALETTE.pureWhite,
    PALETTE.obsidian,
    `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${isWide ? 17 * s : 19 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.website}`, w - pad, footY + 27 * s);
}

/**
 * Character Layout 2: 3D Mascot Cutout & Checklist
 * Clean studio background (Crisp Light or Obsidian Dark) with full-body 3D specialist pointing
 * directly at the bold headline, checkmarked highlights, and bottom contact dock.
 */
export function renderCharCutoutSpotlight(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, charCutoutImg, charSceneImg } = b;
  const dark = resolveDark(config.polarity, config.seed % 2 === 0);
  const bg = dark ? PALETTE.obsidian : PALETTE.pureWhite;
  const fg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  const muted = dark ? PALETTE.mutedSilver : PALETTE.slateGray;

  const isWide = w > h * 1.2;
  const isStory = h > w * 1.45;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(50 * s);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (config.accentPattern !== "none") {
    if (config.accentPattern === "grid") {
      drawTechGrid(ctx, 0, 0, w, h, 80 * s, dark ? "rgba(255,255,255,0.04)" : "rgba(9,9,11,0.045)");
    } else {
      drawHalftoneGrid(
        ctx,
        pad,
        h - 240 * s,
        12,
        5,
        18 * s,
        3.5 * s,
        dark ? "rgba(255,255,255,0.09)" : "rgba(9,9,11,0.08)",
        true
      );
    }
  }

  // Soft Radial Studio Glow behind the character on the right
  drawRadialSpotlight(
    ctx,
    w * 0.76,
    h * 0.56,
    w * 0.45,
    dark ? "rgba(255,255,255,0.14)" : "rgba(9,9,11,0.06)",
    "rgba(0,0,0,0)"
  );

  // Header
  drawLogoInBox(ctx, logos, dark, config.logoStyle, pad, pad * 0.8, 220 * s, 90 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = muted;
  ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad * 0.8 + 45 * s);

  const footH = isWide ? 80 * s : 108 * s;

  // Full-Body 3D Cutout Character on Right pointing left at the copy
  const cutout = charCutoutImg || charSceneImg;
  if (cutout) {
    const charW = isWide ? w * 0.40 : w * 0.47;
    const charH = isWide ? h - pad * 1.4 : isStory ? h * 0.56 : h * 0.72;
    const charX = w - charW - pad * 0.35;
    const charY = h - footH - charH + (isWide ? 16 * s : 8 * s);

    drawGroundedFloorShadow(
      ctx,
      charX + charW * 0.55,
      h - footH - 8 * s,
      charW * 0.34,
      18 * s,
      dark
    );

    drawContainedImage(
      ctx,
      cutout,
      charX,
      charY,
      charW,
      charH,
      getCharacterFilter(config.photoTone),
      "right",
      true
    );
  }

  // Left Copy Column
  const colW = isWide ? w * 0.52 : w * 0.53;
  const topY = isWide ? pad + 104 * s : pad + 126 * s;

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = muted;
  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, topY);

  ctx.fillStyle = fg;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    topY + 32 * s,
    colW,
    isWide ? 56 * s : 78 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03,
    true,
    fg,
    bg
  );

  ctx.fillStyle = muted;
  ctx.font = `500 ${isWide ? 18 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  const descEnd =
    head.endY +
    14 * s +
    drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, colW, isWide ? 25 * s : 30 * s, 3);

  // Checkmarked Service List
  let sy = descEnd + (isWide ? 18 * s : 28 * s);
  const maxItems = isWide ? 2 : isStory ? 5 : 4;
  ctx.font = `600 ${isWide ? 18 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(maxItems, content.services.length); i++) {
    drawCheckCircle(ctx, pad + 13 * s, sy + 13 * s, 11 * s, fg, bg);
    ctx.fillStyle = fg;
    drawWrappedText(ctx, content.services[i], pad + 36 * s, sy, colW - 40 * s, 26 * s, 2);
    sy += isWide ? 38 * s : 52 * s;
  }

  // Bottom Solid Dock
  const footY = h - footH;
  ctx.fillStyle = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  ctx.fillRect(0, footY, w, footH);
  const dockFg = dark ? PALETTE.obsidian : PALETTE.pureWhite;
  const dockBg = dark ? PALETTE.pureWhite : PALETTE.obsidian;

  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY + (footH - 52 * s) / 2,
    52 * s,
    26 * s,
    dockFg,
    dockBg,
    `800 ${18 * s}px "Plus Jakarta Sans", sans-serif`
  );

  drawPhoneIcon(ctx, w * 0.45, footY + footH * 0.34, 12 * s, dockFg, dockBg);
  ctx.fillStyle = dockFg;
  ctx.font = `600 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(content.phone, w * 0.45 + 22 * s, footY + footH * 0.34);

  drawMailIcon(ctx, w * 0.45, footY + footH * 0.68, 12 * s, dockFg, dockBg);
  ctx.font = `500 ${18 * s}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`${content.email}  ·  ${content.website}`, w * 0.45 + 22 * s, footY + footH * 0.68);
}

/**
 * Character Layout 3: 3D Mascot Split Showcase
 * Pairs a crisp site / quad-camera window with the 3D character cutout standing across the architectural split.
 */
export function renderCharSplitShowcase(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, charCutoutImg, secondaryImg, tertiaryImg, primaryImg } = b;
  const darkLeft = resolveDark(config.polarity, config.seed % 2 === 1);
  const leftBg = darkLeft ? PALETTE.obsidian : PALETTE.alabaster;
  const leftFg = darkLeft ? PALETTE.pureWhite : PALETTE.obsidian;
  const leftMuted = darkLeft ? PALETTE.mutedSilver : PALETTE.slateGray;
  const rightBg = darkLeft ? PALETTE.pureWhite : PALETTE.obsidian;

  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(48 * s);

  ctx.fillStyle = leftBg;
  ctx.fillRect(0, 0, w, h);

  // Right contrasting architectural panel
  const splitX = isWide ? w * 0.56 : w * 0.58;
  ctx.fillStyle = rightBg;
  ctx.fillRect(splitX, 0, w - splitX, h);

  // Top Header across split
  drawLogoInBox(ctx, logos, darkLeft, config.logoStyle, pad, pad * 0.8, 210 * s, 86 * s, "left");

  // Site / Live Cam Inset in Top-Right Panel
  const insetX = splitX + 26 * s;
  const insetW = w - insetX - pad * 0.7;
  const insetY = pad * 0.85;
  const insetH = isWide ? h * 0.38 : h * 0.25;
  const sitePhoto = secondaryImg || tertiaryImg || primaryImg;
  if (sitePhoto) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 24 * s;
    ctx.shadowOffsetY = 10 * s;
    ctx.beginPath();
    ctx.roundRect(insetX, insetY, insetW, insetH, 18 * s);
    ctx.fillStyle = PALETTE.charcoal;
    ctx.fill();
    ctx.clip();
    drawCoverImage(ctx, sitePhoto, insetX, insetY, insetW, insetH, getPhotoFilter(config.photoTone));
    ctx.restore();
  }

  // 3D Cutout Character overlapping the lower right panel
  const cutout = charCutoutImg || b.charSceneImg;
  if (cutout) {
    const charH = isWide ? h * 0.68 : h * 0.58;
    const charW = w - splitX + 60 * s;
    drawGroundedFloorShadow(
      ctx,
      splitX + (w - splitX) * 0.54,
      h - pad - 10 * s,
      125 * s,
      18 * s,
      !darkLeft
    );
    drawContainedImage(
      ctx,
      cutout,
      splitX - 36 * s,
      h - pad - charH,
      charW,
      charH,
      getCharacterFilter(config.photoTone),
      "center",
      true
    );
  }

  // Left Typography Column
  const textW = splitX - pad - 24 * s;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = leftMuted;
  ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, pad + 110 * s);

  ctx.fillStyle = leftFg;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    pad + 144 * s,
    textW,
    isWide ? 54 * s : 74 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03
  );

  ctx.fillStyle = leftMuted;
  ctx.font = `500 ${isWide ? 18 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  const descEnd =
    head.endY +
    14 * s +
    drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, textW, isWide ? 25 * s : 30 * s, 3);

  // Numbered Feature Cards in Left Column
  let cy = descEnd + 22 * s;
  const cardH = isWide ? 48 * s : 72 * s;
  const maxRows = isWide ? 2 : 3;
  for (let i = 0; i < Math.min(maxRows, content.services.length); i++) {
    ctx.save();
    ctx.fillStyle = darkLeft ? PALETTE.charcoal : PALETTE.pureWhite;
    ctx.strokeStyle = darkLeft ? "rgba(255,255,255,0.16)" : "#D4D4D8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pad, cy, textW, cardH, 14 * s);
    ctx.fill();
    ctx.stroke();

    drawCheckCircle(ctx, pad + 26 * s, cy + cardH / 2, 11 * s, leftFg, leftBg);
    ctx.fillStyle = leftFg;
    ctx.font = `600 ${isWide ? 16 * s : 19 * s}px "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(content.services[i].slice(0, 29), pad + 48 * s, cy + cardH / 2);
    ctx.restore();
    cy += cardH + 12 * s;
  }

  // Bottom Left CTA + Phone
  const footY = h - pad - 58 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    52 * s,
    26 * s,
    leftFg,
    leftBg,
    `800 ${18 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );
  ctx.fillStyle = leftMuted;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "top";
  ctx.fillText(content.phone, pad, footY + 60 * s);
}

/**
 * Multi-Slide Carousel Renderer
 * Renders cohesive 5-slide Instagram / Facebook carousel decks starring the 3D Lensara Specialist.
 */
export function renderCarouselSlide(
  ctx: CanvasRenderingContext2D,
  b: RenderBundle,
  slide: CarouselSlide,
  slideImg: DrawableImage | null,
  slideIdx: number,
  totalSlides: number
) {
  const { w, h, content, config, logos, charCutoutImg, charSceneImg, secondaryImg, tertiaryImg, quaternaryImg, primaryImg } = b;
  const isWide = w > h * 1.2;
  const isStory = h > w * 1.45;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);
  const isLast = slideIdx >= totalSlides - 1;

  // Determine alternating slide polarity unless explicitly locked
  const defaultDark = slide.templateStyle === "cover-scene" || slide.templateStyle === "cta-closing" || slideIdx % 2 === 0;
  const dark = resolveDark(config.polarity, defaultDark);
  const bg = dark ? PALETTE.obsidian : PALETTE.pureWhite;
  const fg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  const muted = dark ? PALETTE.mutedSilver : PALETTE.slateGray;

  // 1. Cover Hook or Full-Bleed Closing Scene (Matches competitor @globalcctvms Slide 1 & Final Slide)
  if (slide.templateStyle === "cover-scene" || slide.templateStyle === "cta-closing") {
    const scene = slideImg || charSceneImg || secondaryImg;
    ctx.fillStyle = PALETTE.obsidian;
    ctx.fillRect(0, 0, w, h);

    if (scene) {
      drawCoverImage(
        ctx,
        scene,
        0,
        0,
        w,
        h,
        getCharacterFilter(config.photoTone),
        isWide ? 0.22 : 0.28,
        isStory ? 0.85 : 0.62
      );
    }

    const grad = ctx.createLinearGradient(0, 0, w * 0.86, 0);
    grad.addColorStop(0, "rgba(9,9,11,0.95)");
    grad.addColorStop(0.45, "rgba(9,9,11,0.84)");
    grad.addColorStop(0.7, "rgba(9,9,11,0.22)");
    grad.addColorStop(1, "rgba(9,9,11,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const bGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    bGrad.addColorStop(0, "rgba(9,9,11,0)");
    bGrad.addColorStop(1, "rgba(9,9,11,0.94)");
    ctx.fillStyle = bGrad;
    ctx.fillRect(0, 0, w, h);

    drawLogoInBox(ctx, logos, true, config.logoStyle, pad, pad * 0.82, 210 * s, 86 * s, "left");
    drawSlideProgressHeader(ctx, slideIdx, totalSlides, w - pad, pad * 0.82 + 43 * s, PALETTE.pureWhite, PALETTE.mutedSilver, s);

    const colW = isWide ? w * 0.52 : w * 0.57;
    const textStartY = isWide ? pad + 112 * s : h * 0.26;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = PALETTE.mutedSilver;
    ctx.font = `700 ${17 * s}px "JetBrains Mono", monospace`;
    ctx.fillText(slide.badge.toUpperCase(), pad, textStartY);

    ctx.fillStyle = PALETTE.pureWhite;
    const head = drawFitHeadline(
      ctx,
      slide.headline,
      pad,
      textStartY + 34 * s,
      colW,
      isWide ? 56 * s : 82 * s,
      '"Oswald", sans-serif',
      "700",
      3,
      1.03,
      true,
      PALETTE.pureWhite,
      PALETTE.obsidian
    );

    ctx.fillStyle = PALETTE.pureWhite;
    ctx.fillRect(pad, head.endY + 18 * s, 160 * s, 5 * s);

    ctx.fillStyle = PALETTE.alabaster;
    ctx.font = `400 ${isWide ? 18 * s : 23 * s}px "Plus Jakarta Sans", sans-serif`;
    const bodyEnd =
      head.endY +
      40 * s +
      drawWrappedText(ctx, slide.body, pad, head.endY + 40 * s, colW, isWide ? 26 * s : 33 * s, 4);

    if (slide.bullets.length > 0 && !isWide) {
      let sy = bodyEnd + 24 * s;
      ctx.font = `600 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
      for (let i = 0; i < Math.min(3, slide.bullets.length); i++) {
        drawCheckCircle(ctx, pad + 13 * s, sy + 13 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
        ctx.fillStyle = PALETTE.pureWhite;
        ctx.fillText(slide.bullets[i].slice(0, 32), pad + 36 * s, sy);
        sy += 44 * s;
      }
    }

    const footY = h - pad - 56 * s;
    const ctaText = isLast ? content.ctaLabel.toUpperCase() : "SWIPE TO LEARN →";
    drawPill(
      ctx,
      ctaText,
      pad,
      footY,
      54 * s,
      28 * s,
      PALETTE.pureWhite,
      PALETTE.obsidian,
      `800 ${18 * s}px "Plus Jakarta Sans", sans-serif`,
      undefined,
      true
    );
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${18 * s}px "JetBrains Mono", monospace`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(isLast ? `${content.phone}  ·  ${content.website}` : content.website, w - pad, footY + 27 * s);
    return;
  }

  // 2. Tip / Value Slides (Cutout / Split / Monitor Wall + 3D Character)
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (config.accentPattern !== "none") {
    drawTechGrid(ctx, 0, 0, w, h, 84 * s, dark ? "rgba(255,255,255,0.035)" : "rgba(9,9,11,0.04)");
  }

  drawLogoInBox(ctx, logos, dark, config.logoStyle, pad, pad * 0.8, 210 * s, 86 * s, "left");
  drawSlideProgressHeader(ctx, slideIdx, totalSlides, w - pad, pad * 0.8 + 43 * s, fg, muted, s);

  const cutout = charCutoutImg || slideImg || charSceneImg;
  const colW = isWide ? w * 0.52 : w * 0.54;
  const footY = h - pad - 56 * s;

  // Right Side Visual Showcase
  if (slide.templateStyle === "tip-monitor" && !isWide) {
    const wallW = w * 0.41;
    const wallH = h * 0.34;
    drawQuadMonitorWall(
      ctx,
      w - pad - wallW,
      pad + 120 * s,
      wallW,
      wallH,
      [secondaryImg || primaryImg, tertiaryImg || secondaryImg, quaternaryImg || primaryImg, primaryImg],
      ["CAM 01", "CAM 02", "CAM 03", "CAM 04"],
      getPhotoFilter(config.photoTone),
      s * 0.72,
      !dark
    );
    if (cutout) {
      drawContainedImage(
        ctx,
        cutout,
        w - w * 0.42 - pad * 0.2,
        pad + 120 * s + wallH - 30 * s,
        w * 0.40,
        h - (pad + 120 * s + wallH) - 70 * s,
        getCharacterFilter(config.photoTone),
        "right",
        true
      );
    }
  } else {
    drawRadialSpotlight(
      ctx,
      w * 0.76,
      h * 0.54,
      w * 0.42,
      dark ? "rgba(255,255,255,0.13)" : "rgba(9,9,11,0.06)",
      "rgba(0,0,0,0)"
    );

    if (slide.templateStyle === "tip-split" && (secondaryImg || tertiaryImg) && !isWide) {
      const boxW = w * 0.38;
      const boxH = h * 0.24;
      const bx = w - pad - boxW;
      const by = pad + 116 * s;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 18 * s);
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.2)" : "#D4D4D8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip();
      drawCoverImage(ctx, (secondaryImg || tertiaryImg)!, bx, by, boxW, boxH, getPhotoFilter(config.photoTone));
      ctx.restore();
    }

    if (cutout) {
      const charW = isWide ? w * 0.40 : w * 0.46;
      const charH = isWide ? h * 0.76 : h * 0.64;
      const charX = w - charW - pad * 0.35;
      const charY = h - pad - charH - 12 * s;
      drawGroundedFloorShadow(ctx, charX + charW * 0.55, h - pad - 18 * s, charW * 0.32, 16 * s, dark);
      drawContainedImage(
        ctx,
        cutout,
        charX,
        charY,
        charW,
        charH,
        getCharacterFilter(config.photoTone),
        "right",
        true
      );
    }
  }

  // Left Slide Number Badge + Headline + Body + Takeaway Bullets
  const topY = isWide ? pad + 104 * s : pad + 126 * s;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = fg;
  ctx.font = `800 ${isWide ? 48 * s : 64 * s}px "Oswald", sans-serif`;
  ctx.fillText(slide.badge.toUpperCase(), pad, topY);

  const head = drawFitHeadline(
    ctx,
    slide.headline,
    pad,
    topY + (isWide ? 56 * s : 76 * s),
    colW,
    isWide ? 50 * s : 68 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03
  );

  ctx.fillStyle = fg;
  ctx.fillRect(pad, head.endY + 14 * s, 96 * s, 4 * s);

  ctx.fillStyle = muted;
  ctx.font = `500 ${isWide ? 18 * s : 22 * s}px "Plus Jakarta Sans", sans-serif`;
  const bodyEnd =
    head.endY +
    32 * s +
    drawWrappedText(ctx, slide.body, pad, head.endY + 32 * s, colW, isWide ? 25 * s : 32 * s, 4);

  let sy = bodyEnd + 22 * s;
  ctx.font = `600 ${isWide ? 17 * s : 20 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(isWide ? 2 : 3, slide.bullets.length); i++) {
    drawCheckCircle(ctx, pad + 13 * s, sy + 13 * s, 11 * s, fg, bg);
    ctx.fillStyle = fg;
    drawWrappedText(ctx, slide.bullets[i], pad + 36 * s, sy, colW - 40 * s, 26 * s, 2);
    sy += isWide ? 38 * s : 52 * s;
  }

  // Bottom Swipe / Website Bar
  drawPill(
    ctx,
    isLast ? content.ctaLabel.toUpperCase() : "SWIPE →",
    pad,
    footY,
    50 * s,
    24 * s,
    fg,
    bg,
    `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = muted;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "middle";
  ctx.fillText(content.website, pad + 170 * s, footY + 25 * s);
}
