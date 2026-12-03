import type { DesignConfig, PostContent } from "../types/post";
import type { ProcessedLogos } from "../utils/imageProcessing";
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

export interface RenderBundle {
  w: number;
  h: number;
  content: PostContent;
  config: DesignConfig;
  logos: ProcessedLogos;
  primaryImg: DrawableImage | null;
  secondaryImg: DrawableImage | null;
  tertiaryImg: DrawableImage | null;
  quaternaryImg: DrawableImage | null;
  charSceneImg: DrawableImage | null;
  charCutoutImg: DrawableImage | null;
}

export function pickSubjectVisual(b: RenderBundle): {
  img: DrawableImage | null;
  filter: string;
} {
  if (b.config.includeMascot && b.charCutoutImg) {
    const filter =
      b.config.photoTone === "monochrome"
        ? "grayscale(100%) contrast(1.12)"
        : "contrast(1.06) saturate(1.04)";
    return { img: b.charCutoutImg, filter };
  }
  return { img: b.primaryImg, filter: getPhotoFilter(b.config.photoTone) };
}

function resolveDark(config: DesignConfig, defaultDark: boolean): boolean {
  if (config.polarity === "dark") return true;
  if (config.polarity === "light") return false;
  return defaultDark;
}

/**
 * 1. 4-Cam Live Monitor Wall (Competitor Ad Flagship)
 * Sleek 2x2 quad-view surveillance monitor wall showing real sites + bold highlighted headline + CTA.
 */
export function renderMultiFeedWall(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg, secondaryImg, tertiaryImg, quaternaryImg } = b;
  const dark = resolveDark(config, true);
  const bg = dark ? PALETTE.obsidian : PALETTE.alabaster;
  const fg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  const muted = dark ? PALETTE.mutedSilver : PALETTE.slateGray;

  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(50 * s);
  const flip = config.seed % 2 === 1;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (dark) {
    drawRadialSpotlight(ctx, w * 0.68, h * 0.45, w * 0.6, "rgba(255,255,255,0.08)", "rgba(9,9,11,0)");
  }
  if (config.accentPattern === "grid") {
    drawTechGrid(ctx, 0, 0, w, h, 84 * s, dark ? "rgba(255,255,255,0.04)" : "rgba(9,9,11,0.045)");
  }

  const wallImages = [
    secondaryImg || primaryImg,
    tertiaryImg || secondaryImg,
    quaternaryImg || primaryImg,
    primaryImg || secondaryImg,
  ];
  const camLabels = [
    "CAM 01 · FORECOURT",
    "CAM 02 · STOREFRONT",
    "CAM 03 · LOADING BAY",
    "CAM 04 · OPS CENTER",
  ];

  if (isWide) {
    const wallW = w * 0.48;
    const wallH = h - pad * 2;
    const wallX = flip ? pad : w - pad - wallW;
    const textX = flip ? pad + wallW + 38 * s : pad;
    const textW = w - wallW - pad * 2 - 38 * s;

    drawQuadMonitorWall(ctx, wallX, pad, wallW, wallH, wallImages, camLabels, getPhotoFilter(config.photoTone), s, !dark);

    drawLogoInBox(ctx, logos, dark, config.logoStyle, textX, pad, 185 * s, 76 * s, "left");
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = muted;
    ctx.font = `600 ${15 * s}px "JetBrains Mono", monospace`;
    ctx.fillText(content.kicker.toUpperCase(), textX, pad + 96 * s);

    ctx.fillStyle = fg;
    const head = drawFitHeadline(
      ctx,
      content.headline,
      textX,
      pad + 124 * s,
      textW,
      58 * s,
      '"Oswald", sans-serif',
      "700",
      2,
      1.04,
      true,
      fg,
      bg
    );

    ctx.fillStyle = muted;
    ctx.font = `500 ${18 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, textX, head.endY + 14 * s, textW, 26 * s, 3);

    drawPill(
      ctx,
      content.ctaLabel.toUpperCase(),
      textX,
      h - pad - 52 * s,
      48 * s,
      26 * s,
      fg,
      bg,
      `800 ${16 * s}px "Plus Jakarta Sans", sans-serif`,
      undefined,
      true
    );
    ctx.fillStyle = fg;
    ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(content.phone, textX + 235 * s, h - pad - 28 * s);
    return;
  }

  // Top Header Row
  drawLogoInBox(ctx, logos, dark, config.logoStyle, pad, pad * 0.85, 225 * s, 94 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = muted;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad * 0.85 + 47 * s);

  // Headline + Highlighted Block
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = muted;
  ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.subheadline.toUpperCase(), pad, pad + 116 * s);

  ctx.fillStyle = fg;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    pad + 150 * s,
    w - pad * 2,
    80 * s,
    '"Oswald", sans-serif',
    "700",
    2,
    1.04,
    true,
    fg,
    bg
  );

  // Quad-view 2x2 Monitor Wall
  const wallY = head.endY + 26 * s;
  const wallH = Math.min(480 * s, h * 0.42);
  drawQuadMonitorWall(
    ctx,
    pad,
    wallY,
    w - pad * 2,
    wallH,
    wallImages,
    camLabels,
    getPhotoFilter(config.photoTone),
    s,
    !dark
  );

  // 2x2 Service Highlights below Monitor Wall
  const listY = wallY + wallH + 34 * s;
  const colW = (w - pad * 2 - 24 * s) / 2;
  ctx.font = `600 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    const cx = pad + (i % 2) * (colW + 24 * s);
    const cy = listY + Math.floor(i / 2) * 52 * s;
    drawCheckCircle(ctx, cx + 13 * s, cy + 13 * s, 12 * s, fg, bg);
    ctx.fillStyle = fg;
    ctx.fillText(content.services[i].slice(0, 27), cx + 36 * s, cy);
  }

  // Bottom Grounded Contact Bar
  const footY = h - pad - 60 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    56 * s,
    30 * s,
    fg,
    bg,
    `800 ${20 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = fg;
  ctx.font = `600 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + 28 * s);
}

/**
 * 2. 3D Hardware Studio Spotlight
 * Deep obsidian radial glow behind floating 3D camera hardware + elevated frosted service card.
 */
export function renderAgencySpotlight(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);
  const flip = config.seed % 2 === 1;

  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid + dramatic studio spotlight
  drawTechGrid(ctx, 0, 0, w, h, 72 * s, "rgba(255,255,255,0.035)");
  const spotX = isWide ? (flip ? w * 0.27 : w * 0.73) : w * 0.5;
  const spotY = isWide ? h * 0.48 : h * 0.34;
  drawRadialSpotlight(ctx, spotX, spotY, w * 0.44, "rgba(255,255,255,0.22)", "rgba(9,9,11,0)");

  const subject = pickSubjectVisual(b);

  if (isWide) {
    const camX = flip ? pad : w * 0.54;
    const camW = w * 0.42;
    const textX = flip ? w * 0.48 : pad;
    const textW = w * 0.45;

    if (subject.img) {
      drawContainedImage(
        ctx,
        subject.img,
        camX,
        pad * 0.8,
        camW,
        h - pad * 1.6,
        subject.filter,
        "center",
        true
      );
    }

    drawLogoInBox(ctx, logos, true, config.logoStyle, textX, pad, 195 * s, 82 * s, "left");
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = PALETTE.mutedSilver;
    ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
    ctx.fillText(content.kicker.toUpperCase(), textX, pad + 102 * s);

    ctx.fillStyle = PALETTE.pureWhite;
    const head = drawFitHeadline(
      ctx,
      content.headline,
      textX,
      pad + 132 * s,
      textW,
      62 * s,
      '"Oswald", sans-serif',
      "700",
      2,
      1.03
    );

    ctx.fillStyle = PALETTE.silverLine;
    ctx.font = `400 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, textX, head.endY + 14 * s, textW, 27 * s, 3);

    drawPill(
      ctx,
      content.ctaLabel.toUpperCase(),
      textX,
      h - pad - 54 * s,
      52 * s,
      28 * s,
      PALETTE.pureWhite,
      PALETTE.obsidian,
      `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`,
      undefined,
      true
    );

    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(content.phone, textX + 245 * s, h - pad - 28 * s);
    return;
  }

  // Top Header
  drawLogoInBox(ctx, logos, true, config.logoStyle, w / 2 - 125 * s, pad * 0.8, 250 * s, 96 * s, "center");

  // Elevated Dark Glass Service Deck on lower half
  const deckY = h * 0.45;
  const deckH = h - deckY - pad;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 40 * s;
  ctx.shadowOffsetY = 18 * s;
  ctx.fillStyle = "#141418";
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, deckY, w - pad * 2, deckH, 28 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Giant floating 3D camera or specialist breaking over the top edge of the deck
  if (subject.img) {
    const camSize = Math.min(440 * s, h * 0.37);
    drawContainedImage(
      ctx,
      subject.img,
      w / 2 - camSize / 2,
      pad + 94 * s,
      camSize,
      camSize,
      subject.filter,
      "center",
      true
    );
  }

  // Typography inside Deck
  const innerPad = 42 * s;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.mutedSilver;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.subheadline.toUpperCase(), w / 2, deckY + 86 * s);

  ctx.fillStyle = PALETTE.pureWhite;
  const headSize = Math.min(72 * s, ((w - pad * 2 - innerPad * 2) / Math.max(8, content.headline.length)) * 1.55);
  ctx.font = `800 ${headSize}px "Oswald", sans-serif`;
  ctx.fillText(content.headline.toUpperCase(), w / 2, deckY + 118 * s);

  // 2x2 Feature Pills inside deck
  const gridY = deckY + 214 * s;
  const cellW = (w - pad * 2 - innerPad * 2 - 18 * s) / 2;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    const cx = pad + innerPad + (i % 2) * (cellW + 18 * s);
    const cy = gridY + Math.floor(i / 2) * 74 * s;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cellW, 60 * s, 14 * s);
    ctx.fill();
    ctx.stroke();

    drawCheckCircle(ctx, cx + 26 * s, cy + 30 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(content.services[i].slice(0, 24), cx + 48 * s, cy + 30 * s);
    ctx.restore();
  }

  // Bottom CTA + Contact inside Deck
  const footY = deckY + deckH - 86 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad + innerPad,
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
  ctx.font = `600 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad - innerPad, footY + 27 * s);
}

/**
 * 3. Dynamic Diagonal Slash
 * Dramatic 18-deg diagonal split between Pure White and Deep Obsidian with drop-shadowed hardware crossing the seam.
 */
export function renderAngledDiagonalPro(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg } = b;
  const darkTop = resolveDark(config, config.seed % 2 === 1);
  const topBg = darkTop ? PALETTE.obsidian : PALETTE.pureWhite;
  const botBg = darkTop ? PALETTE.pureWhite : PALETTE.obsidian;
  const topFg = darkTop ? PALETTE.pureWhite : PALETTE.obsidian;
  const botFg = darkTop ? PALETTE.obsidian : PALETTE.pureWhite;

  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  ctx.fillStyle = topBg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal Silver Accent Stripe + Opposite Solid Half
  ctx.save();
  ctx.fillStyle = "#A1A1AA";
  ctx.beginPath();
  if (isWide) {
    ctx.moveTo(w * 0.56, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.36, h);
  } else {
    ctx.moveTo(0, h * 0.56);
    ctx.lineTo(w, h * 0.38);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = botBg;
  ctx.beginPath();
  if (isWide) {
    ctx.moveTo(w * 0.59, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.39, h);
  } else {
    ctx.moveTo(0, h * 0.585);
    ctx.lineTo(w, h * 0.405);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Logo top-left
  drawLogoInBox(ctx, logos, darkTop, config.logoStyle, pad, pad * 0.85, 220 * s, 90 * s, "left");

  const subject = pickSubjectVisual(b);

  if (isWide) {
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = topFg;
    const head = drawFitHeadline(
      ctx,
      content.headline,
      pad,
      154 * s,
      w * 0.44,
      62 * s,
      '"Oswald", sans-serif',
      "700",
      2,
      1.03,
      true,
      topFg,
      topBg
    );

    ctx.fillStyle = darkTop ? PALETTE.silverLine : PALETTE.slateGray;
    ctx.font = `400 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, w * 0.38, 27 * s, 3);

    drawPill(
      ctx,
      content.ctaLabel.toUpperCase(),
      pad,
      h - pad - 54 * s,
      50 * s,
      26 * s,
      topFg,
      topBg,
      `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`
    );

    if (subject.img) {
      drawContainedImage(ctx, subject.img, w * 0.50, pad * 0.6, w * 0.46, h - pad * 1.2, subject.filter, "right", true);
    }
    return;
  }

  // Headline Top-Left
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = topFg;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    pad + 116 * s,
    w * 0.58,
    78 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03,
    true,
    topFg,
    topBg
  );

  ctx.fillStyle = darkTop ? PALETTE.silverLine : PALETTE.slateGray;
  ctx.font = `500 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
  drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, w * 0.48, 31 * s, 3);

  // Subject Cutout (3D Specialist or Camera) resting across the diagonal seam on the right
  if (subject.img) {
    drawContainedImage(
      ctx,
      subject.img,
      w * 0.48,
      h * 0.12,
      w * 0.48,
      h * 0.50,
      subject.filter,
      "right",
      true
    );
  }

  // Bottom Contrast Area: Services Checklist + Contact
  let sy = h * 0.62;
  ctx.fillStyle = botFg;
  ctx.font = `700 ${21 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.servicesHeader.toUpperCase(), pad, sy);
  sy += 44 * s;

  ctx.font = `500 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    drawCheckCircle(ctx, pad + 14 * s, sy + 13 * s, 12 * s, botFg, botBg);
    ctx.fillStyle = botFg;
    ctx.fillText(content.services[i].slice(0, 36), pad + 40 * s, sy);
    sy += 48 * s;
  }

  const footY = h - pad - 58 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    54 * s,
    28 * s,
    botFg,
    botBg,
    `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = botFg;
  ctx.font = `600 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + 27 * s);
}

/**
 * 4. Night Watch Scrim Ad (Full-bleed site photo + dark vignette + highlighted hook + bottom feature strip)
 */
export function renderHeroScrimHook(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, secondaryImg, tertiaryImg, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  const hero = (config.seed % 2 === 0 ? secondaryImg : tertiaryImg) || primaryImg;
  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  if (hero) {
    drawCoverImage(ctx, hero, 0, 0, w, h, getPhotoFilter(config.photoTone), 0.35);
  }

  // Deep dramatic contrast gradient scrim
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(9,9,11,0.78)");
  grad.addColorStop(0.35, "rgba(9,9,11,0.34)");
  grad.addColorStop(0.60, "rgba(9,9,11,0.86)");
  grad.addColorStop(1, "rgba(9,9,11,0.97)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawLogoInBox(ctx, logos, true, config.logoStyle, pad, pad * 0.85, 220 * s, 90 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad * 0.85 + 45 * s);

  if (isWide) {
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = PALETTE.pureWhite;
    const head = drawFitHeadline(
      ctx,
      content.headline,
      pad,
      h * 0.34,
      w * 0.54,
      62 * s,
      '"Oswald", sans-serif',
      "700",
      2,
      1.04,
      true,
      PALETTE.pureWhite,
      PALETTE.obsidian
    );

    ctx.fillStyle = PALETTE.alabaster;
    ctx.font = `400 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, pad, head.endY + 12 * s, w * 0.50, 27 * s, 2);

    drawPill(
      ctx,
      content.ctaLabel.toUpperCase(),
      pad,
      h - pad - 52 * s,
      48 * s,
      26 * s,
      PALETTE.pureWhite,
      PALETTE.obsidian,
      `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`
    );
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, h - pad - 28 * s);
    return;
  }

  // Dramatic Hook Typography mid-lower
  const baseTextY = h * 0.45;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.silverLine;
  ctx.font = `600 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, baseTextY);

  ctx.fillStyle = PALETTE.pureWhite;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    baseTextY + 34 * s,
    w - pad * 2,
    84 * s,
    '"Oswald", sans-serif',
    "700",
    2,
    1.05,
    true,
    PALETTE.pureWhite,
    PALETTE.obsidian
  );

  ctx.fillStyle = PALETTE.alabaster;
  ctx.font = `400 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
  drawWrappedText(ctx, content.description, pad, head.endY + 16 * s, w - pad * 2, 32 * s, 2);

  // 3 Clean Frosted Glass Benefit Cards along bottom
  const cardY = h - pad - 246 * s;
  const cardW = (w - pad * 2 - 24 * s) / 3;
  const cardH = 148 * s;

  for (let i = 0; i < Math.min(3, content.services.length); i++) {
    const cx = pad + i * (cardW + 12 * s);
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.strokeStyle = "rgba(255,255,255,0.24)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cardY, cardW, cardH, 16 * s);
    ctx.fill();
    ctx.stroke();

    drawCheckCircle(ctx, cx + 28 * s, cardY + 32 * s, 12 * s, PALETTE.pureWhite, PALETTE.obsidian);
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = "top";
    drawWrappedText(ctx, content.services[i], cx + 18 * s, cardY + 58 * s, cardW - 36 * s, 26 * s, 3);
    ctx.restore();
  }

  // Contact Dock
  const footY = h - pad - 58 * s;
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    56 * s,
    30 * s,
    PALETTE.pureWhite,
    PALETTE.obsidian,
    `800 ${20 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + 28 * s);
}

/**
 * 5. Unmonitored vs Lensara (High-Converting Competitor Comparison Ad)
 * Contrasts "Without Monitoring" pain points against "Lensara 24/7 Watch" solution.
 */
export function renderCompareValue(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(48 * s);

  ctx.fillStyle = PALETTE.alabaster;
  ctx.fillRect(0, 0, w, h);

  drawLogoInBox(ctx, logos, false, config.logoStyle, pad, pad * 0.85, 220 * s, 88 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.slateGray;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad * 0.85 + 44 * s);

  // Headline Top
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.obsidian;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    pad + (isWide ? 92 * s : 112 * s),
    isWide ? w * 0.65 : w - pad * 2,
    isWide ? 54 * s : 72 * s,
    '"Oswald", sans-serif',
    "700",
    2,
    1.03
  );

  // Two Side-by-Side Comparison Panels
  const boxY = head.endY + 24 * s;
  const boxH = h - boxY - pad - (isWide ? 72 * s : 112 * s);
  const colW = (w - pad * 2 - 20 * s) / 2;

  // Left: Muted Gray "Standard Cameras Only"
  ctx.save();
  ctx.fillStyle = PALETTE.pureWhite;
  ctx.strokeStyle = "#D4D4D8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, boxY, colW, boxH, 22 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.slateGray;
  ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.fillText("UNMONITORED CAMERAS", pad + 28 * s, boxY + 28 * s);

  const painPoints = [
    "Footage checked only after theft",
    "No live operator intervention",
    "Blind spots during night shifts",
    "Zero daily audit reporting",
  ];
  ctx.font = `500 ${isWide ? 17 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < (isWide ? 3 : 4); i++) {
    const py = boxY + 78 * s + i * (isWide ? 52 * s : 64 * s);
    ctx.strokeStyle = "#A1A1AA";
    ctx.lineWidth = 2.5 * s;
    const x0 = pad + 32 * s;
    ctx.beginPath();
    ctx.moveTo(x0, py + 4 * s);
    ctx.lineTo(x0 + 14 * s, py + 18 * s);
    ctx.moveTo(x0 + 14 * s, py + 4 * s);
    ctx.lineTo(x0, py + 18 * s);
    ctx.stroke();

    ctx.fillStyle = PALETTE.slateGray;
    drawWrappedText(ctx, painPoints[i], pad + 62 * s, py, colW - 88 * s, 26 * s, 2);
  }
  ctx.restore();

  // Right: High-Contrast Obsidian "Lensara 24/7 Watch"
  const rx = pad + colW + 20 * s;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 28 * s;
  ctx.shadowOffsetY = 12 * s;
  ctx.fillStyle = PALETTE.obsidian;
  ctx.beginPath();
  ctx.roundRect(rx, boxY, colW, boxH, 22 * s);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `700 ${18 * s}px "JetBrains Mono", monospace`;
  ctx.fillText("LENSARA 24/7 MONITORING", rx + 28 * s, boxY + 28 * s);

  ctx.font = `600 ${isWide ? 17 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(isWide ? 3 : 4, content.services.length); i++) {
    const py = boxY + 78 * s + i * (isWide ? 52 * s : 64 * s);
    drawCheckCircle(ctx, rx + 40 * s, py + 11 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
    ctx.fillStyle = PALETTE.pureWhite;
    drawWrappedText(ctx, content.services[i], rx + 64 * s, py, colW - 88 * s, 26 * s, 2);
  }

  // Optional floating mini camera badge top-right
  if (primaryImg && !isWide) {
    drawContainedImage(ctx, primaryImg, w - pad - 180 * s, pad + 32 * s, 175 * s, 175 * s, getPhotoFilter(config.photoTone), "right", true);
  }

  // Bottom CTA & Contact
  const footY = h - pad - (isWide ? 52 * s : 72 * s);
  drawPill(
    ctx,
    content.ctaLabel.toUpperCase(),
    pad,
    footY,
    isWide ? 48 * s : 58 * s,
    30 * s,
    PALETTE.obsidian,
    PALETTE.pureWhite,
    `800 ${isWide ? 17 * s : 20 * s}px "Plus Jakarta Sans", sans-serif`,
    undefined,
    true
  );

  ctx.fillStyle = PALETTE.obsidian;
  ctx.font = `600 ${isWide ? 18 * s : 21 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + (isWide ? 24 * s : 29 * s));
}
