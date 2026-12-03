import type { MediaAsset } from "../types/post";

export const BLACK_LOGO_PATH =
  "/assets/aistudio/Black_and_White_Illustrated_Cctv_Service__Instagram_Post_0bc03626.png";
export const WHITE_LOGO_PATH =
  "/assets/aistudio/Green_and_White_Corporate_CCTV_Instagram_Post_ec212212.png";

export const STUDIO_ASSETS: MediaAsset[] = [
  {
    id: "char-control-room",
    label: "3D Specialist · Control Room",
    category: "character",
    src: "/src/assets/images/lensara_char_control_room_1796326503215.jpg",
    removeWhiteBg: false,
  },
  {
    id: "char-entrance",
    label: "3D Specialist · Entrance Point",
    category: "character",
    src: "/src/assets/images/lensara_char_entrance_point_1796326504575.jpg",
    removeWhiteBg: false,
  },
  {
    id: "char-warehouse",
    label: "3D Specialist · Warehouse",
    category: "character",
    src: "/src/assets/images/lensara_char_warehouse_watch_1796326504049.jpg",
    removeWhiteBg: false,
  },
  {
    id: "char-cutout",
    label: "3D Specialist · Cutout Pose",
    category: "character",
    src: "/src/assets/images/lensara_char_studio_cutout_1796326504286.jpg",
    removeWhiteBg: true,
  },
  {
    id: "ptz-dome-studio",
    label: "PTZ Dome Camera (Cutout)",
    category: "camera",
    src: "/src/assets/images/cctv_ptz_dome_studio_1796325997002.jpg",
    removeWhiteBg: true,
  },
  {
    id: "bullet-studio",
    label: "Bullet Camera (Cutout)",
    category: "camera",
    src: "/src/assets/images/cctv_bullet_camera_studio_1796150715147.jpg",
    removeWhiteBg: true,
  },
  {
    id: "pole-cameras",
    label: "Pole & Dome Pair (Cutout)",
    category: "camera",
    src: "/src/assets/images/cctv_dome_pole_cameras_1796150715578.jpg",
    removeWhiteBg: true,
  },
  {
    id: "control-room",
    label: "24/7 Control Room",
    category: "scene",
    src: "/src/assets/images/cctv_control_room_monitors_1796150715227.jpg",
    removeWhiteBg: false,
  },
  {
    id: "gas-station",
    label: "US Gas Station Site",
    category: "scene",
    src: "/src/assets/images/cctv_gas_station_twilight_1796150715301.jpg",
    removeWhiteBg: false,
  },
  {
    id: "warehouse",
    label: "Warehouse Operations",
    category: "scene",
    src: "/src/assets/images/cctv_warehouse_monitoring_1796150716164.jpg",
    removeWhiteBg: false,
  },
  {
    id: "retail-store",
    label: "24/7 Retail & C-Store",
    category: "scene",
    src: "/src/assets/images/cctv_retail_store_night_1796325997517.jpg",
    removeWhiteBg: false,
  },
];

export interface ProcessedLogos {
  blackHorizontal: HTMLCanvasElement | null;
  whiteStacked: HTMLCanvasElement | null;
  blackShield: HTMLCanvasElement | null;
  whiteShield: HTMLCanvasElement | null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function cropCanvasToAlpha(source: HTMLCanvasElement, pad = 2): HTMLCanvasElement {
  const ctx = source.getContext("2d");
  if (!ctx) return source;
  const { width, height } = source;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 12) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!found) return source;

  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

  const out = document.createElement("canvas");
  out.width = sw;
  out.height = sh;
  const octx = out.getContext("2d");
  if (octx) {
    octx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  return out;
}

/**
 * Strips solid white or solid black background from logo image with smooth anti-aliased alpha.
 */
function stripLogoBackground(
  img: HTMLImageElement,
  bgType: "white" | "black"
): HTMLCanvasElement {
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (bgType === "white") {
      const alpha = Math.max(0, Math.min(255, Math.round(((240 - lum) / 110) * 255)));
      data[i] = 9;
      data[i + 1] = 9;
      data[i + 2] = 11;
      data[i + 3] = alpha;
    } else {
      const alpha = Math.max(0, Math.min(255, Math.round(((lum - 18) / 110) * 255)));
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = alpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return cropCanvasToAlpha(canvas, 4);
}

function extractShield(
  croppedLogo: HTMLCanvasElement,
  mode: "left" | "top"
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  if (mode === "left") {
    const cutW = Math.round(croppedLogo.width * 0.27);
    out.width = cutW;
    out.height = croppedLogo.height;
    const ctx = out.getContext("2d");
    ctx?.drawImage(croppedLogo, 0, 0, cutW, croppedLogo.height, 0, 0, cutW, croppedLogo.height);
  } else {
    const cutH = Math.round(croppedLogo.height * 0.62);
    out.width = croppedLogo.width;
    out.height = cutH;
    const ctx = out.getContext("2d");
    ctx?.drawImage(croppedLogo, 0, 0, croppedLogo.width, cutH, 0, 0, croppedLogo.width, cutH);
  }
  return cropCanvasToAlpha(out, 2);
}

/**
 * Edge-connected flood-fill to remove pure white studio backdrop and light neutral studio floor shadows
 * from isolated cutouts while keeping the subject and dark shoes completely sharp.
 */
function removeEdgeWhiteBackground(
  img: HTMLImageElement,
  isCharacterCutout = false
): HTMLCanvasElement {
  const maxDim = 1040;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const isBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (isCharacterCutout) {
      // Remove pure white plus soft neutral studio shadow around bottom boots,
      // while preserving warm skin tones (higher chroma) and black uniform/shoes.
      const y = Math.floor(idx / w);
      const nearFloor = y > h * 0.88;
      const lumThreshold = nearFloor ? 172 : 214;
      const chromaLimit = nearFloor ? 14 : 20;
      return minC > lumThreshold && maxC - minC < chromaLimit;
    }
    return minC > 224 && maxC - minC < 18;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx] && isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // Feather 2px halo border around cleared background for clean anti-aliased cutout edges
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (!visited[idx]) {
          const neighborsCleared =
            visited[idx - 1] + visited[idx + 1] + visited[idx - w] + visited[idx + w];
          if (neighborsCleared > 0) {
            const p = idx * 4;
            const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
            const minC = Math.min(data[p], data[p + 1], data[p + 2]);
            const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
            if (lum > 185 && maxC - minC < 22) {
              data[p + 3] = Math.round(data[p + 3] * (pass === 0 ? 0.35 : 0.65));
            }
          }
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return cropCanvasToAlpha(canvas, 6);
}

const processedImageCache = new Map<string, HTMLCanvasElement | HTMLImageElement>();

export async function loadLogos(): Promise<ProcessedLogos> {
  const [blackImg, whiteImg] = await Promise.all([
    loadImage(BLACK_LOGO_PATH),
    loadImage(WHITE_LOGO_PATH),
  ]);

  const blackHorizontal = stripLogoBackground(blackImg, "white");
  const whiteStacked = stripLogoBackground(whiteImg, "black");
  const blackShield = extractShield(blackHorizontal, "left");
  const whiteShield = extractShield(whiteStacked, "top");

  return {
    blackHorizontal,
    whiteStacked,
    blackShield,
    whiteShield,
  };
}

export async function loadMediaAsset(
  asset: MediaAsset
): Promise<HTMLCanvasElement | HTMLImageElement> {
  const cacheKey = `${asset.id}:${asset.src}:${Boolean(asset.removeWhiteBg)}`;
  const cached = processedImageCache.get(cacheKey);
  if (cached) return cached;

  const img = await loadImage(asset.src);
  const result = asset.removeWhiteBg
    ? removeEdgeWhiteBackground(img, asset.category === "character")
    : img;
  processedImageCache.set(cacheKey, result);
  return result;
}
