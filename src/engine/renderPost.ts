import {
  ASPECT_DIMENSIONS,
  type DesignConfig,
  type PostContent,
} from "../types/post";
import type { ProcessedLogos } from "../utils/imageProcessing";
import type { DrawableImage } from "./canvasPrimitives";
import {
  renderAgencySpotlight,
  renderAngledDiagonalPro,
  renderCompareValue,
  renderHeroScrimHook,
  renderMultiFeedWall,
  type RenderBundle,
} from "./renderLayoutsA";
import {
  renderBentoMosaic,
  renderCircularPortal,
  renderDuotoneRibbon,
  renderFloatingGlassCard,
  renderMinimalSwissPoster,
} from "./renderLayoutsB";
import {
  renderCarouselSlide,
  renderCharCutoutSpotlight,
  renderCharEditorialScene,
  renderCharSplitShowcase,
} from "./renderLayoutsChar";

export async function renderPostToCanvas(
  canvas: HTMLCanvasElement,
  content: PostContent,
  config: DesignConfig,
  logos: ProcessedLogos,
  primaryImg: DrawableImage | null,
  secondaryImg: DrawableImage | null,
  tertiaryImg: DrawableImage | null,
  quaternaryImg: DrawableImage | null,
  charSceneImg: DrawableImage | null,
  charCutoutImg: DrawableImage | null,
  slideVisualImg: DrawableImage | null = null,
  exportScale = 1
): Promise<void> {
  if (typeof document !== "undefined" && document.fonts) {
    await document.fonts.ready;
  }

  const dims = ASPECT_DIMENSIONS[config.aspect];
  const w = dims.width;
  const h = dims.height;

  canvas.width = Math.round(w * exportScale);
  canvas.height = Math.round(h * exportScale);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(exportScale, exportScale);

  const bundle: RenderBundle = {
    w,
    h,
    content,
    config,
    logos,
    primaryImg,
    secondaryImg,
    tertiaryImg,
    quaternaryImg,
    charSceneImg,
    charCutoutImg,
  };

  if (config.mode === "carousel" && content.carouselSlides.length > 0) {
    const safeIdx = Math.max(
      0,
      Math.min(content.carouselSlides.length - 1, config.activeSlideIndex)
    );
    const slide = content.carouselSlides[safeIdx];
    renderCarouselSlide(
      ctx,
      bundle,
      slide,
      slideVisualImg,
      safeIdx,
      content.carouselSlides.length
    );
    ctx.restore();
    return;
  }

  switch (config.layoutId) {
    case "char-editorial-scene":
      renderCharEditorialScene(ctx, bundle);
      break;
    case "char-cutout-spotlight":
      renderCharCutoutSpotlight(ctx, bundle);
      break;
    case "char-split-showcase":
      renderCharSplitShowcase(ctx, bundle);
      break;
    case "multi-feed-wall":
      renderMultiFeedWall(ctx, bundle);
      break;
    case "agency-spotlight":
      renderAgencySpotlight(ctx, bundle);
      break;
    case "angled-diagonal-pro":
      renderAngledDiagonalPro(ctx, bundle);
      break;
    case "hero-scrim-hook":
      renderHeroScrimHook(ctx, bundle);
      break;
    case "compare-value":
      renderCompareValue(ctx, bundle);
      break;
    case "bento-mosaic":
      renderBentoMosaic(ctx, bundle);
      break;
    case "circular-portal":
      renderCircularPortal(ctx, bundle);
      break;
    case "duotone-ribbon":
      renderDuotoneRibbon(ctx, bundle);
      break;
    case "floating-glass-card":
      renderFloatingGlassCard(ctx, bundle);
      break;
    case "minimal-swiss-poster":
      renderMinimalSwissPoster(ctx, bundle);
      break;
  }

  ctx.restore();
}
