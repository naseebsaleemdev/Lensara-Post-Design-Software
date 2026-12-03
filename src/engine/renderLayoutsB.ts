import {
  PALETTE,
  drawCheckCircle,
  drawContainedImage,
  drawCoverImage,
  drawFitHeadline,
  drawHalftoneGrid,
  drawLogoInBox,
  drawMailIcon,
  drawPhoneIcon,
  drawPill,
  drawRadialSpotlight,
  drawWrappedText,
  getPhotoFilter,
} from "./canvasPrimitives";
import { pickSubjectVisual, type RenderBundle } from "./renderLayoutsA";

/**
 * 6. Commercial Bento Mosaic
 * Shadowed agency grid pairing live site photo, camera cutout, bold condensed title & numbered perks.
 */
export function renderBentoMosaic(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg, secondaryImg } = b;
  const dark = config.polarity === "dark";
  const bg = dark ? PALETTE.obsidian : PALETTE.alabaster;
  const cardBg = dark ? PALETTE.charcoal : PALETTE.pureWhite;
  const border = dark ? "rgba(255,255,255,0.16)" : "#D4D4D8";
  const fg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  const muted = dark ? PALETTE.mutedSilver : PALETTE.slateGray;

  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(44 * s);
  const gap = Math.round(18 * s);
  const flip = config.seed % 2 === 1;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const drawShadowCard = (x: number, y: number, cw: number, ch: number, r: number, fill: string = cardBg) => {
    ctx.save();
    ctx.shadowColor = dark ? "rgba(0,0,0,0.4)" : "rgba(9,9,11,0.08)";
    ctx.shadowBlur = 24 * s;
    ctx.shadowOffsetY = 10 * s;
    ctx.fillStyle = fill;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, r);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  if (isWide) {
    const leftW = w * 0.5;
    const rightX = pad + leftW + gap;
    const rightW = w - rightX - pad;

    drawShadowCard(pad, pad, leftW, h - pad * 2, 22 * s);
    drawLogoInBox(ctx, logos, dark, config.logoStyle, pad + 28 * s, pad + 24 * s, 180 * s, 72 * s, "left");

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = fg;
    const head = drawFitHeadline(ctx, content.headline, pad + 28 * s, pad + 116 * s, leftW - 56 * s, 60 * s, '"Oswald", sans-serif', "700", 2, 1.03);
    ctx.fillStyle = muted;
    ctx.font = `400 ${18 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, pad + 28 * s, head.endY + 12 * s, leftW - 56 * s, 26 * s, 3);

    drawPill(
      ctx,
      content.ctaLabel.toUpperCase(),
      pad + 28 * s,
      h - pad - 74 * s,
      48 * s,
      24 * s,
      fg,
      dark ? PALETTE.obsidian : PALETTE.pureWhite,
      `800 ${16 * s}px "Plus Jakarta Sans", sans-serif`
    );
    ctx.fillStyle = muted;
    ctx.font = `600 ${16 * s}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillText(content.phone, pad + 245 * s, h - pad - 50 * s);

    // Right Top Photo + Bottom 2x2
    const photoH = (h - pad * 2 - gap) * 0.55;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rightX, pad, rightW, photoH, 20 * s);
    ctx.clip();
    const img = secondaryImg || primaryImg;
    if (img) drawCoverImage(ctx, img, rightX, pad, rightW, photoH, getPhotoFilter(config.photoTone));
    ctx.restore();

    const gy = pad + photoH + gap;
    const cellW = (rightW - gap) / 2;
    const cellH = (h - pad - gy - gap) / 2;
    for (let i = 0; i < Math.min(4, content.services.length); i++) {
      const cx = rightX + (i % 2) * (cellW + gap);
      const cy = gy + Math.floor(i / 2) * (cellH + gap);
      drawShadowCard(cx, cy, cellW, cellH, 16 * s);
      ctx.fillStyle = fg;
      ctx.font = `600 ${15 * s}px "Plus Jakarta Sans", sans-serif`;
      ctx.textBaseline = "top";
      drawWrappedText(ctx, content.services[i], cx + 16 * s, cy + 20 * s, cellW - 32 * s, 20 * s, 2);
    }
    return;
  }

  // Top Header Strip
  drawLogoInBox(ctx, logos, dark, config.logoStyle, pad, pad * 0.8, 220 * s, 86 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = muted;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), w - pad, pad * 0.8 + 43 * s);

  // Middle Row: Site Photo + Studio Camera Cutout
  const row1Y = pad + 106 * s;
  const row1H = Math.min(420 * s, h * 0.35);
  const bigW = (w - pad * 2 - gap) * 0.60;
  const smallW = w - pad * 2 - gap - bigW;
  const photoX = flip ? pad + smallW + gap : pad;
  const camX = flip ? pad : pad + bigW + gap;

  drawShadowCard(photoX, row1Y, bigW, row1H, 24 * s);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, row1Y, bigW, row1H, 24 * s);
  ctx.clip();
  if (secondaryImg || primaryImg) {
    drawCoverImage(ctx, (secondaryImg || primaryImg)!, photoX, row1Y, bigW, row1H, getPhotoFilter(config.photoTone));
  }
  ctx.restore();

  drawShadowCard(camX, row1Y, smallW, row1H, 24 * s, dark ? PALETTE.graphite : PALETTE.pureWhite);
  if (primaryImg) {
    drawContainedImage(ctx, primaryImg, camX + 20 * s, row1Y + 20 * s, smallW - 40 * s, row1H - 40 * s, getPhotoFilter(config.photoTone), "center", true);
  }

  // Headline Banner Card
  const row2Y = row1Y + row1H + gap;
  drawShadowCard(pad, row2Y, w - pad * 2, 168 * s, 22 * s);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = fg;
  const head = drawFitHeadline(ctx, content.headline, pad + 32 * s, row2Y + 24 * s, w - pad * 2 - 64 * s, 68 * s, '"Oswald", sans-serif', "700", 1, 1.02);
  ctx.fillStyle = muted;
  ctx.font = `500 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
  drawWrappedText(ctx, content.description, pad + 32 * s, head.endY + 10 * s, w - pad * 2 - 64 * s, 28 * s, 2);

  // Numbered 2x2 Perks Grid
  const row3Y = row2Y + 168 * s + gap;
  const footH = 104 * s;
  const availH = h - pad - footH - gap - row3Y;
  const cellW = (w - pad * 2 - gap) / 2;
  const cellH = (availH - gap) / 2;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    const cx = pad + (i % 2) * (cellW + gap);
    const cy = row3Y + Math.floor(i / 2) * (cellH + gap);
    drawShadowCard(cx, cy, cellW, cellH, 18 * s);
    ctx.fillStyle = muted;
    ctx.font = `600 ${15 * s}px "JetBrains Mono", monospace`;
    ctx.fillText(`0${i + 1}`, cx + 24 * s, cy + 18 * s);
    ctx.fillStyle = fg;
    ctx.font = `600 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.services[i], cx + 24 * s, cy + 44 * s, cellW - 48 * s, 26 * s, 2);
  }

  // Bottom Solid Footer
  const footY = h - pad - footH;
  ctx.fillStyle = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  ctx.beginPath();
  ctx.roundRect(pad, footY, w - pad * 2, footH, 22 * s);
  ctx.fill();

  const invFg = dark ? PALETTE.obsidian : PALETTE.pureWhite;
  const invBg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  drawPill(ctx, content.ctaLabel.toUpperCase(), pad + 22 * s, footY + (footH - 52 * s) / 2, 52 * s, 26 * s, invFg, invBg, `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`);
  ctx.fillStyle = invFg;
  ctx.font = `600 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad - 26 * s, footY + footH / 2);
}

/**
 * 7. Optical Lens Portal
 * Concentric precision lens rings framing your site photography beside crisp checklist & contact dock.
 */
export function renderCircularPortal(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, secondaryImg, primaryImg } = b;
  const dark = config.polarity === "dark";
  const bg = dark ? PALETTE.obsidian : PALETTE.pureWhite;
  const fg = dark ? PALETTE.pureWhite : PALETTE.obsidian;
  const muted = dark ? PALETTE.mutedSilver : PALETTE.slateGray;

  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (config.accentPattern !== "none") {
    drawHalftoneGrid(ctx, pad, h - 220 * s, 10, 4, 18 * s, 3.5 * s, dark ? "rgba(255,255,255,0.1)" : "rgba(9,9,11,0.1)", true);
  }

  drawLogoInBox(ctx, logos, dark, config.logoStyle, pad, pad * 0.85, 220 * s, 88 * s, "left");

  // Concentric Optical Lens Portal
  const portalR = isWide ? h * 0.35 : Math.min(255 * s, w * 0.28);
  const pcx = isWide ? w * 0.74 : w * 0.70;
  const pcy = isWide ? h * 0.48 : h * 0.34;

  ctx.save();
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "#E4E4E7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pcx, pcy, portalR + 42 * s, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = fg;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(pcx, pcy, portalR + 18 * s, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(pcx, pcy, portalR, 0, Math.PI * 2);
  ctx.clip();
  const hero = secondaryImg || primaryImg;
  if (hero) {
    drawCoverImage(ctx, hero, pcx - portalR, pcy - portalR, portalR * 2, portalR * 2, getPhotoFilter(config.photoTone));
  }
  ctx.restore();

  // Headline Left
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = muted;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, pad + 114 * s);

  ctx.fillStyle = fg;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    pad,
    pad + 148 * s,
    isWide ? w * 0.45 : w * 0.48,
    isWide ? 60 * s : 78 * s,
    '"Oswald", sans-serif',
    "700",
    3,
    1.03
  );

  ctx.fillStyle = muted;
  ctx.font = `400 ${isWide ? 18 * s : 22 * s}px "Plus Jakarta Sans", sans-serif`;
  drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, isWide ? w * 0.44 : w * 0.42, isWide ? 26 * s : 31 * s, 4);

  if (!isWide) {
    let sy = Math.max(head.endY + 170 * s, pcy + portalR + 36 * s);
    ctx.font = `600 ${21 * s}px "Plus Jakarta Sans", sans-serif`;
    const colW = (w - pad * 2 - 20 * s) / 2;
    for (let i = 0; i < Math.min(4, content.services.length); i++) {
      const cx = pad + (i % 2) * (colW + 20 * s);
      const cy = sy + Math.floor(i / 2) * 56 * s;
      drawCheckCircle(ctx, cx + 13 * s, cy + 13 * s, 12 * s, fg, bg);
      ctx.fillStyle = fg;
      ctx.fillText(content.services[i].slice(0, 26), cx + 36 * s, cy);
    }
  }

  // Bottom Contact Dock
  const footY = h - pad - 58 * s;
  drawPill(ctx, content.ctaLabel.toUpperCase(), pad, footY, 54 * s, 28 * s, fg, bg, `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`, undefined, true);

  ctx.fillStyle = fg;
  ctx.font = `600 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + 27 * s);
}

/**
 * 8. Studio Ribbon & Cutout
 * Crisp white studio canvas with bold black architectural ribbons, floating camera shadow & bottom dock.
 */
export function renderDuotoneRibbon(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.fillRect(0, 0, w, h);

  // Bold Obsidian Accent Ribbon Band
  const bandY = isWide ? 0 : h * 0.28;
  const bandH = isWide ? h : h * 0.28;
  if (!isWide) {
    ctx.fillStyle = PALETTE.obsidian;
    ctx.fillRect(0, bandY, w, bandH);
  } else {
    ctx.fillStyle = PALETTE.obsidian;
    ctx.fillRect(w * 0.56, 0, w * 0.44, h);
  }

  drawLogoInBox(ctx, logos, false, config.logoStyle, pad, pad * 0.85, 220 * s, 90 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isWide ? PALETTE.pureWhite : PALETTE.slateGray;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad * 0.85 + 45 * s);

  const subject = pickSubjectVisual(b);

  if (isWide) {
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = PALETTE.obsidian;
    const head = drawFitHeadline(ctx, content.headline, pad, 152 * s, w * 0.48, 60 * s, '"Oswald", sans-serif', "700", 2, 1.03);
    ctx.fillStyle = PALETTE.slateGray;
    ctx.font = `400 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, pad, head.endY + 12 * s, w * 0.46, 27 * s, 3);

    drawPill(ctx, content.ctaLabel.toUpperCase(), pad, h - pad - 54 * s, 50 * s, 26 * s, PALETTE.obsidian, PALETTE.pureWhite, `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`);
    if (subject.img) {
      drawContainedImage(ctx, subject.img, w * 0.58, pad * 0.8, w * 0.38, h - pad * 1.6, subject.filter, "center", true);
    }
    return;
  }

  // Headline inside Obsidian Ribbon Left
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.mutedSilver;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), pad, bandY + 34 * s);

  ctx.fillStyle = PALETTE.pureWhite;
  drawFitHeadline(ctx, content.headline, pad, bandY + 68 * s, w * 0.50, 74 * s, '"Oswald", sans-serif', "700", 3, 1.03);

  // Subject Cutout overlapping right of Obsidian Ribbon
  if (subject.img) {
    drawContainedImage(ctx, subject.img, w * 0.52, bandY - 72 * s, w * 0.44, bandH + 144 * s, subject.filter, "right", true);
  }

  // Checklist & Description below Ribbon
  let curY = bandY + bandH + 46 * s;
  ctx.fillStyle = PALETTE.charcoal;
  ctx.font = `500 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
  curY += drawWrappedText(ctx, content.description, pad, curY, w - pad * 2, 32 * s, 2) + 26 * s;

  const colW = (w - pad * 2 - 24 * s) / 2;
  ctx.font = `600 ${21 * s}px "Plus Jakarta Sans", sans-serif`;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    const cx = pad + (i % 2) * (colW + 24 * s);
    const cy = curY + Math.floor(i / 2) * 56 * s;
    drawCheckCircle(ctx, cx + 14 * s, cy + 13 * s, 12 * s, PALETTE.obsidian, PALETTE.pureWhite);
    ctx.fillStyle = PALETTE.obsidian;
    ctx.fillText(content.services[i].slice(0, 26), cx + 38 * s, cy);
  }

  // Solid Obsidian Contact Footer
  const footH = 112 * s;
  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, h - footH, w, footH);
  drawPill(ctx, content.ctaLabel.toUpperCase(), pad, h - footH + 28 * s, 56 * s, 28 * s, PALETTE.pureWhite, PALETTE.obsidian, `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`);
  drawPhoneIcon(ctx, w * 0.48, h - footH + 36 * s, 13 * s, PALETTE.pureWhite, PALETTE.obsidian);
  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "middle";
  ctx.fillText(content.phone, w * 0.48 + 24 * s, h - footH + 36 * s);
  drawMailIcon(ctx, w * 0.48, h - footH + 76 * s, 13 * s, PALETTE.pureWhite, PALETTE.obsidian);
  ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(content.email, w * 0.48 + 24 * s, h - footH + 76 * s);
}

/**
 * 9. Elevated Glass Deck
 * Control-room backdrop with elevated dark glass deck, overlapping camera cutout & bold white CTA.
 */
export function renderFloatingGlassCard(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, secondaryImg, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  const bgImg = secondaryImg || primaryImg;
  if (bgImg) {
    drawCoverImage(ctx, bgImg, 0, 0, w, h, getPhotoFilter(config.photoTone));
  }
  ctx.fillStyle = "rgba(9,9,11,0.68)";
  ctx.fillRect(0, 0, w, h);

  drawLogoInBox(ctx, logos, true, config.logoStyle, pad, pad * 0.85, 220 * s, 90 * s, "left");

  const cardY = isWide ? pad + 92 * s : h * 0.25;
  const cardH = h - cardY - pad;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.52)";
  ctx.shadowBlur = 44 * s;
  ctx.shadowOffsetY = 20 * s;
  ctx.fillStyle = "rgba(18,18,22,0.92)";
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, cardY, w - pad * 2, cardH, 28 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const subject = pickSubjectVisual(b);
  if (subject.img) {
    const camW = isWide ? w * 0.36 : 360 * s;
    const camH = isWide ? cardH * 0.9 : 360 * s;
    drawContainedImage(
      ctx,
      subject.img,
      w - pad - camW - 18 * s,
      cardY - (isWide ? 24 * s : 120 * s),
      camW,
      camH,
      subject.filter,
      "right",
      true
    );
  }

  const ix = pad + 40 * s;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.mutedSilver;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.kicker.toUpperCase(), ix, cardY + 34 * s);

  ctx.fillStyle = PALETTE.pureWhite;
  const head = drawFitHeadline(
    ctx,
    content.headline,
    ix,
    cardY + 68 * s,
    isWide ? w * 0.48 : w * 0.52,
    isWide ? 56 * s : 72 * s,
    '"Oswald", sans-serif',
    "700",
    2,
    1.03
  );

  ctx.fillStyle = PALETTE.silverLine;
  ctx.font = `400 ${isWide ? 18 * s : 21 * s}px "Plus Jakarta Sans", sans-serif`;
  const descEnd =
    head.endY +
    12 * s +
    drawWrappedText(ctx, content.description, ix, head.endY + 12 * s, isWide ? w * 0.48 : w - pad * 2 - 80 * s, isWide ? 26 * s : 30 * s, 3);

  if (!isWide) {
    let sy = descEnd + 26 * s;
    ctx.font = `600 ${21 * s}px "Plus Jakarta Sans", sans-serif`;
    for (let i = 0; i < Math.min(4, content.services.length); i++) {
      drawCheckCircle(ctx, ix + 13 * s, sy + 13 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
      ctx.fillStyle = PALETTE.pureWhite;
      ctx.fillText(content.services[i].slice(0, 34), ix + 38 * s, sy);
      sy += 48 * s;
    }
  }

  const footY = cardY + cardH - 80 * s;
  drawPill(ctx, content.ctaLabel.toUpperCase(), ix, footY, 52 * s, 28 * s, PALETTE.pureWhite, PALETTE.obsidian, `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`, undefined, true);

  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${19 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad - 40 * s, footY + 26 * s);
}

/**
 * 10. Executive Ad Grid
 * High-contrast dark typographic agency ad with vertical rule, boxed capabilities & clean hardware inset.
 */
export function renderMinimalSwissPoster(ctx: CanvasRenderingContext2D, b: RenderBundle) {
  const { w, h, content, config, logos, secondaryImg, primaryImg } = b;
  const isWide = w > h * 1.2;
  const s = isWide ? h / 630 : w / 1080;
  const pad = Math.round(52 * s);

  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  drawRadialSpotlight(ctx, w * 0.8, h * 0.2, w * 0.5, "rgba(255,255,255,0.08)", "rgba(9,9,11,0)");

  drawLogoInBox(ctx, logos, true, config.logoStyle, pad, pad * 0.85, 210 * s, 90 * s, "left");
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillStyle = PALETTE.mutedSilver;
  ctx.font = `600 ${17 * s}px "JetBrains Mono", monospace`;
  ctx.fillText(content.locationBadge.toUpperCase(), w - pad, pad);

  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, pad + 106 * s);
  ctx.lineTo(w - pad, pad + 106 * s);
  ctx.stroke();

  if (isWide) {
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.pureWhite;
    const head = drawFitHeadline(ctx, content.headline, pad, pad + 128 * s, w * 0.48, 58 * s, '"Oswald", sans-serif', "700", 2, 1.03, true, PALETTE.pureWhite, PALETTE.obsidian);
    ctx.fillStyle = PALETTE.silverLine;
    ctx.font = `400 ${18 * s}px "Plus Jakarta Sans", sans-serif`;
    drawWrappedText(ctx, content.description, pad, head.endY + 12 * s, w * 0.46, 26 * s, 3);
    drawPill(ctx, content.ctaLabel.toUpperCase(), pad, h - pad - 52 * s, 48 * s, 26 * s, PALETTE.pureWhite, PALETTE.obsidian, `800 ${17 * s}px "Plus Jakarta Sans", sans-serif`);

    const rx = w * 0.55;
    const rw = w - rx - pad;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, pad + 128 * s, rw, h - pad * 2 - 128 * s, 20 * s);
    ctx.clip();
    if (secondaryImg || primaryImg) {
      drawCoverImage(ctx, (secondaryImg || primaryImg)!, rx, pad + 128 * s, rw, h - pad * 2 - 128 * s, getPhotoFilter(config.photoTone));
    }
    ctx.restore();
    return;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.pureWhite;
  const head = drawFitHeadline(ctx, content.headline, pad, pad + 132 * s, w - pad * 2, 84 * s, '"Oswald", sans-serif', "700", 2, 1.04, true, PALETTE.pureWhite, PALETTE.obsidian);

  ctx.fillStyle = PALETTE.silverLine;
  ctx.font = `400 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
  const descEnd = head.endY + 14 * s + drawWrappedText(ctx, content.description, pad, head.endY + 14 * s, w - pad * 2, 32 * s, 2);

  // Photo Window
  const imgY = descEnd + 24 * s;
  const imgH = Math.min(400 * s, h * 0.30);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, imgY, w - pad * 2, imgH, 22 * s);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  if (secondaryImg || primaryImg) {
    drawCoverImage(ctx, (secondaryImg || primaryImg)!, pad, imgY, w - pad * 2, imgH, getPhotoFilter(config.photoTone));
  }
  ctx.restore();

  // 2x2 Boxed Capabilities
  const gridY = imgY + imgH + 24 * s;
  const colW = (w - pad * 2 - 18 * s) / 2;
  for (let i = 0; i < Math.min(4, content.services.length); i++) {
    const cx = pad + (i % 2) * (colW + 18 * s);
    const cy = gridY + Math.floor(i / 2) * 84 * s;
    ctx.save();
    ctx.fillStyle = PALETTE.charcoal;
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cy, colW, 70 * s, 14 * s);
    ctx.fill();
    ctx.stroke();
    drawCheckCircle(ctx, cx + 26 * s, cy + 35 * s, 11 * s, PALETTE.pureWhite, PALETTE.obsidian);
    ctx.fillStyle = PALETTE.pureWhite;
    ctx.font = `600 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(content.services[i].slice(0, 25), cx + 48 * s, cy + 35 * s);
    ctx.restore();
  }

  const footY = h - pad - 56 * s;
  drawPill(ctx, content.ctaLabel.toUpperCase(), pad, footY, 54 * s, 28 * s, PALETTE.pureWhite, PALETTE.obsidian, `800 ${19 * s}px "Plus Jakarta Sans", sans-serif`);
  ctx.fillStyle = PALETTE.pureWhite;
  ctx.font = `600 ${20 * s}px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(`${content.phone}  ·  ${content.email}`, w - pad, footY + 27 * s);
}
