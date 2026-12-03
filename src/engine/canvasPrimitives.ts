import type { LogoStyle, PhotoTone } from "../types/post";
import type { ProcessedLogos } from "../utils/imageProcessing";

export type DrawableImage = HTMLCanvasElement | HTMLImageElement;

export const PALETTE = {
  obsidian: "#09090B",
  charcoal: "#141417",
  graphite: "#27272A",
  slateGray: "#52525B",
  mutedSilver: "#A1A1AA",
  silverLine: "#D4D4D8",
  alabaster: "#F4F4F5",
  pureWhite: "#FFFFFF",
} as const;

export function getPhotoFilter(tone: PhotoTone): string {
  if (tone === "monochrome") return "grayscale(100%) contrast(1.16)";
  if (tone === "silver-contrast") return "saturate(0.24) contrast(1.1)";
  return "contrast(1.06)";
}

export function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, y + i * lineHeight);
  }
  return lines.length * lineHeight;
}

export function drawFitHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  initialSize: number,
  fontFamily: string,
  weight = "700",
  maxLines = 3,
  lineHeightRatio = 1.04,
  highlightLastLine = false,
  highlightFill = "#FFFFFF",
  highlightText = "#09090B"
): { endY: number; lineCount: number; fontSize: number } {
  let size = initialSize;
  let lines: string[] = [];

  while (size >= 26) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    const words = text.trim().toUpperCase().split(/\s+/);
    const widestWord = Math.max(...words.map((w) => ctx.measureText(w).width), 0);
    lines = wrapLines(ctx, text.toUpperCase(), maxWidth, maxLines);
    const fitsAllWords = widestWord <= maxWidth;
    const rebuiltWordCount = lines.join(" ").split(/\s+/).filter(Boolean).length;
    if (fitsAllWords && rebuiltWordCount >= words.length) {
      break;
    }
    size -= 4;
  }

  ctx.font = `${weight} ${size}px ${fontFamily}`;
  const lh = Math.round(size * lineHeightRatio);
  const currentFill = ctx.fillStyle;

  for (let i = 0; i < lines.length; i++) {
    const ly = y + i * lh;
    if (highlightLastLine && i === lines.length - 1 && lines.length >= 2) {
      const tw = ctx.measureText(lines[i]).width;
      const padX = size * 0.18;
      const padY = size * 0.08;
      ctx.save();
      ctx.fillStyle = highlightFill;
      ctx.beginPath();
      ctx.roundRect(x - padX * 0.4, ly - padY, tw + padX * 1.4, size * 1.02 + padY * 2, 8);
      ctx.fill();
      ctx.fillStyle = highlightText;
      ctx.fillText(lines[i], x + padX * 0.25, ly);
      ctx.restore();
    } else {
      ctx.fillStyle = currentFill;
      ctx.fillText(lines[i], x, ly);
    }
  }
  return {
    endY: y + lines.length * lh,
    lineCount: lines.length,
    fontSize: size,
  };
}

export function drawRadialSpotlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  innerColor: string,
  outerColor: string
) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.05, cx, cy, radius);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: DrawableImage,
  x: number,
  y: number,
  w: number,
  h: number,
  filter = "none",
  focusY = 0.5,
  focusX = 0.5
) {
  const iw = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const ih = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  if (!iw || !ih) return;

  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (iw - sw) * focusX;
  const sy = (ih - sh) * focusY;

  ctx.save();
  ctx.filter = filter;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

export function drawContainedImage(
  ctx: CanvasRenderingContext2D,
  img: DrawableImage,
  x: number,
  y: number,
  w: number,
  h: number,
  filter = "none",
  align: "center" | "right" | "left" = "center",
  dropShadow = false
) {
  const iw = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const ih = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  if (!iw || !ih) return;

  const scale = Math.min(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  let dx = x + (w - dw) / 2;
  if (align === "right") dx = x + (w - dw);
  if (align === "left") dx = x;
  const dy = y + (h - dh) / 2;

  ctx.save();
  ctx.filter = filter;
  if (dropShadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 18;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

export function drawQuadMonitorWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  images: (DrawableImage | null)[],
  labels: string[],
  filter: string,
  s: number,
  darkFrame = true
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.34)";
  ctx.shadowBlur = 34 * s;
  ctx.shadowOffsetY = 16 * s;
  ctx.fillStyle = darkFrame ? "#111114" : "#FFFFFF";
  ctx.strokeStyle = darkFrame ? "rgba(255,255,255,0.2)" : "#D4D4D8";
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const pad = 16 * s;
  const gap = 12 * s;
  const cellW = (w - pad * 2 - gap) / 2;
  const cellH = (h - pad * 2 - gap) / 2;

  for (let i = 0; i < 4; i++) {
    const cx = x + pad + (i % 2) * (cellW + gap);
    const cy = y + pad + Math.floor(i / 2) * (cellH + gap);
    const img = images[i % Math.max(1, images.length)];

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx, cy, cellW, cellH, 12 * s);
    ctx.clip();
    if (img) {
      drawCoverImage(ctx, img, cx, cy, cellW, cellH, filter);
    } else {
      ctx.fillStyle = "#27272A";
      ctx.fillRect(cx, cy, cellW, cellH);
    }

    // Subtle dark gradient at bottom of feed for camera label legibility
    const grad = ctx.createLinearGradient(0, cy + cellH * 0.55, 0, cy + cellH);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(9,9,11,0.84)");
    ctx.fillStyle = grad;
    ctx.fillRect(cx, cy, cellW, cellH);

    // Clean crisp corner label (no decorative pulsing dots)
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 ${Math.max(10, 12 * s)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(labels[i] || `CAM 0${i + 1}`, cx + 12 * s, cy + cellH - 10 * s);
    ctx.restore();
  }
}

export function pickLogo(
  logos: ProcessedLogos,
  surfaceIsDark: boolean,
  override: LogoStyle
): DrawableImage | null {
  const useWhite =
    override === "white" ? true : override === "black" ? false : surfaceIsDark;

  if (useWhite) {
    return logos.whiteStacked || logos.blackHorizontal;
  }
  return logos.blackHorizontal || logos.whiteStacked;
}

export function drawLogoInBox(
  ctx: CanvasRenderingContext2D,
  logos: ProcessedLogos,
  surfaceIsDark: boolean,
  override: LogoStyle,
  x: number,
  y: number,
  w: number,
  h: number,
  align: "left" | "center" | "right" = "left"
) {
  const logo = pickLogo(logos, surfaceIsDark, override);
  if (!logo) return;
  drawContainedImage(ctx, logo, x, y, w, h, "none", align);
}

export function drawShieldInBox(
  ctx: CanvasRenderingContext2D,
  logos: ProcessedLogos,
  surfaceIsDark: boolean,
  override: LogoStyle,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const useWhite =
    override === "white" ? true : override === "black" ? false : surfaceIsDark;
  const shield = useWhite ? logos.whiteShield : logos.blackShield;
  if (!shield) return;
  drawContainedImage(ctx, shield, x, y, w, h, "none", "center");
}

export function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  h: number,
  px: number,
  fillColor: string,
  textColor: string,
  font: string,
  strokeColor?: string,
  withShadow = false
): number {
  ctx.save();
  ctx.font = font;
  const tw = ctx.measureText(text).width;
  const w = tw + px * 2;
  const r = h / 2;

  if (withShadow) {
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
  }

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fillColor;
  ctx.fill();
  if (strokeColor) {
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.shadowColor = "transparent";
  ctx.fillStyle = textColor;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return w;
}

export function drawCheckCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  circleFill: string,
  checkColor: string,
  ringColor?: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = circleFill;
  ctx.fill();

  if (ringColor) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.04);
  ctx.lineTo(cx - r * 0.12, cy + r * 0.36);
  ctx.lineTo(cx + r * 0.48, cy - r * 0.34);
  ctx.strokeStyle = checkColor;
  ctx.lineWidth = Math.max(2.2, r * 0.22);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawPhoneIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  bgColor: string,
  fgColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = bgColor;
  ctx.fill();

  const s = r * 0.55;
  ctx.translate(cx, cy);
  ctx.strokeStyle = fgColor;
  ctx.fillStyle = fgColor;
  ctx.lineWidth = Math.max(1.8, r * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-s * 0.65, -s * 0.75);
  ctx.lineTo(-s * 0.25, -s * 0.75);
  ctx.lineTo(-s * 0.1, -s * 0.25);
  ctx.lineTo(-s * 0.35, -s * 0.05);
  ctx.quadraticCurveTo(-s * 0.1, s * 0.3, s * 0.25, s * 0.42);
  ctx.lineTo(s * 0.45, s * 0.15);
  ctx.lineTo(s * 0.85, s * 0.32);
  ctx.lineTo(s * 0.85, s * 0.72);
  ctx.quadraticCurveTo(s * 0.15, s * 0.95, -s * 0.55, s * 0.25);
  ctx.quadraticCurveTo(-s * 0.95, -s * 0.35, -s * 0.65, -s * 0.75);
  ctx.fill();
  ctx.restore();
}

export function drawMailIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  bgColor: string,
  fgColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = bgColor;
  ctx.fill();

  const w = r * 1.08;
  const h = r * 0.76;
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = Math.max(1.8, r * 0.14);
  ctx.lineJoin = "round";
  ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h / 2);
  ctx.lineTo(cx, cy + h * 0.1);
  ctx.lineTo(cx + w / 2, cy - h / 2);
  ctx.stroke();
  ctx.restore();
}

export function drawHalftoneGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cols: number,
  rows: number,
  gap: number,
  maxRadius: number,
  color: string,
  fadeHorizontal = false
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const factor = fadeHorizontal ? 1 - (c / Math.max(1, cols)) * 0.7 : 1;
      const rad = Math.max(1.2, maxRadius * factor);
      ctx.beginPath();
      ctx.arc(x + c * gap, y + r * gap, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawTechGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cellSize: number,
  strokeColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.5;
  for (let gx = x; gx <= x + w; gx += cellSize) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y; gy <= y + h; gy += cellSize) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }
  ctx.restore();
}
