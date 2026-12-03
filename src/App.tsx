import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Layers, RotateCcw, Shuffle } from "lucide-react";
import { StudioSidebar, type EditorTab } from "./components/StudioSidebar";
import {
  CAMPAIGN_PRESETS,
  DEFAULT_CAROUSEL_SLIDES,
  DEFAULT_POST_CONTENT,
} from "./data/presets";
import { renderPostToCanvas } from "./engine/renderPost";
import {
  ASPECT_DIMENSIONS,
  LAYOUT_CATALOG,
  type CarouselSlide,
  type CarouselTemplateStyle,
  type DesignConfig,
  type LayoutId,
  type MediaAsset,
  type PostContent,
  type ThemePolarity,
} from "./types/post";
import {
  BLACK_LOGO_PATH,
  STUDIO_ASSETS,
  WHITE_LOGO_PATH,
  loadLogos,
  loadMediaAsset,
  type ProcessedLogos,
} from "./utils/imageProcessing";

const STORAGE_KEY = "lensara_post_studio_content_v4";

interface SavedHistoryItem {
  id: string;
  layoutId: LayoutId;
  layoutName: string;
  thumbnailUrl: string;
  config: DesignConfig;
}

function loadSavedContent(): PostContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_POST_CONTENT;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_POST_CONTENT,
      ...parsed,
      carouselSlides:
        Array.isArray(parsed.carouselSlides) && parsed.carouselSlides.length > 0
          ? parsed.carouselSlides
          : DEFAULT_CAROUSEL_SLIDES,
    };
  } catch {
    return DEFAULT_POST_CONTENT;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<EditorTab>("design");
  const [content, setContent] = useState<PostContent>(loadSavedContent);
  const [assets, setAssets] = useState<MediaAsset[]>(STUDIO_ASSETS);
  const [config, setConfig] = useState<DesignConfig>({
    mode: "single",
    layoutId: "char-editorial-scene",
    aspect: "ig-portrait",
    polarity: "auto",
    logoStyle: "auto",
    accentPattern: "auto",
    photoTone: "natural",
    includeMascot: true,
    characterVisualId: "char-entrance",
    primaryVisualId: "ptz-dome-studio",
    secondaryVisualId: "gas-station",
    tertiaryVisualId: "retail-store",
    activeSlideIndex: 0,
    seed: 1,
  });

  const [logos, setLogos] = useState<ProcessedLogos | null>(null);
  const [exportScale, setExportScale] = useState<1 | 2>(1);
  const [isRendering, setIsRendering] = useState(true);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [history, setHistory] = useState<SavedHistoryItem[]>([]);
  const [seenLayouts, setSeenLayouts] = useState<LayoutId[]>(["char-editorial-scene"]);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch {
      // ignore storage quota errors
    }
  }, [content]);

  useEffect(() => {
    let active = true;
    loadLogos()
      .then((loaded) => {
        if (active) setLogos(loaded);
      })
      .catch((err) => {
        console.error("Failed to load Lensara logos:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadAssetsForRender = useCallback(
    async (slideIdxOverride?: number) => {
      const pAsset = assets.find((a) => a.id === config.primaryVisualId) || assets[4];
      const sAsset = assets.find((a) => a.id === config.secondaryVisualId) || assets[8];
      const tAsset = assets.find((a) => a.id === config.tertiaryVisualId) || assets[10];
      const qAsset =
        assets.find(
          (a) => a.category === "scene" && a.id !== sAsset?.id && a.id !== tAsset?.id
        ) || assets[7];

      const charSceneAsset =
        assets.find((a) => a.id === config.characterVisualId && !a.removeWhiteBg) ||
        assets.find((a) => a.id === "char-entrance") ||
        assets[0];
      const charCutoutAsset =
        assets.find((a) => a.id === "char-cutout") ||
        assets.find((a) => a.category === "character" && a.removeWhiteBg);

      const sIdx =
        slideIdxOverride !== undefined
          ? slideIdxOverride
          : Math.max(
              0,
              Math.min(content.carouselSlides.length - 1, config.activeSlideIndex)
            );
      const slideVisualId = content.carouselSlides[sIdx]?.visualId;
      const slideAsset = assets.find((a) => a.id === slideVisualId);

      return Promise.all([
        pAsset ? loadMediaAsset(pAsset) : Promise.resolve(null),
        sAsset ? loadMediaAsset(sAsset) : Promise.resolve(null),
        tAsset ? loadMediaAsset(tAsset) : Promise.resolve(null),
        qAsset ? loadMediaAsset(qAsset) : Promise.resolve(null),
        charSceneAsset ? loadMediaAsset(charSceneAsset) : Promise.resolve(null),
        charCutoutAsset ? loadMediaAsset(charCutoutAsset) : Promise.resolve(null),
        slideAsset ? loadMediaAsset(slideAsset) : Promise.resolve(null),
      ]);
    },
    [assets, config, content.carouselSlides]
  );

  const renderCanvas = useCallback(async () => {
    if (!logos || !previewCanvasRef.current) return;
    setIsRendering(true);

    try {
      const [pImg, sImg, tImg, qImg, charSceneImg, charCutoutImg, slideImg] =
        await loadAssetsForRender();

      await renderPostToCanvas(
        previewCanvasRef.current,
        content,
        config,
        logos,
        pImg,
        sImg,
        tImg,
        qImg,
        charSceneImg,
        charCutoutImg,
        slideImg,
        1
      );
    } finally {
      setIsRendering(false);
    }
  }, [logos, loadAssetsForRender, content, config]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const pushCurrentToHistory = useCallback(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const meta = LAYOUT_CATALOG.find((l) => l.id === config.layoutId);
    const thumbCanvas = document.createElement("canvas");
    thumbCanvas.width = 160;
    thumbCanvas.height = Math.round((160 * canvas.height) / Math.max(1, canvas.width));
    const tctx = thumbCanvas.getContext("2d");
    if (tctx) {
      tctx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
    }
    const item: SavedHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      layoutId: config.layoutId,
      layoutName:
        config.mode === "carousel"
          ? `Carousel · Slide ${config.activeSlideIndex + 1}`
          : meta?.name || config.layoutId,
      thumbnailUrl: thumbCanvas.toDataURL("image/jpeg", 0.78),
      config: { ...config },
    };
    setHistory((prev) => [item, ...prev].slice(0, 8));
  }, [config]);

  const handleGenerateNewDesign = () => {
    pushCurrentToHistory();

    const charScenes = assets.filter(
      (a) => a.category === "character" && !a.removeWhiteBg
    );
    const cameraAssets = assets.filter(
      (a) => a.category === "camera" || a.category === "custom"
    );
    const sceneAssets = assets.filter(
      (a) => a.category === "scene" || a.category === "custom"
    );

    const pickDifferent = (pool: MediaAsset[], currentId: string) => {
      if (pool.length <= 1) return pool[0]?.id || currentId;
      const alt = pool.filter((a) => a.id !== currentId);
      return alt[Math.floor(Math.random() * alt.length)].id;
    };

    const polarities: ThemePolarity[] = ["light", "dark", "auto"];

    if (config.mode === "carousel") {
      // Refresh carousel character poses and slide templates while keeping coherent flow
      const styles: CarouselTemplateStyle[] = ["tip-cutout", "tip-split", "tip-monitor"];
      const nextChar = pickDifferent(charScenes, config.characterVisualId);
      setContent((prev) => ({
        ...prev,
        carouselSlides: prev.carouselSlides.map((slide, idx) => {
          if (idx === 0) {
            return { ...slide, visualId: nextChar, templateStyle: "cover-scene" };
          }
          if (idx === prev.carouselSlides.length - 1) {
            return {
              ...slide,
              visualId:
                nextChar === "char-control-room" ? "char-entrance" : "char-control-room",
              templateStyle: "cta-closing",
            };
          }
          return {
            ...slide,
            templateStyle: styles[(idx + config.seed) % styles.length],
          };
        }),
      }));

      setConfig((prev) => ({
        ...prev,
        polarity: polarities[Math.floor(Math.random() * polarities.length)],
        characterVisualId: nextChar,
        secondaryVisualId: pickDifferent(sceneAssets, prev.secondaryVisualId),
        tertiaryVisualId: pickDifferent(sceneAssets, prev.tertiaryVisualId),
        accentPattern: prev.seed % 2 === 0 ? "halftone" : "grid",
        seed: prev.seed + 1,
      }));
      return;
    }

    // Non-repeating shuffle deck across all 13 layouts
    let unseen = LAYOUT_CATALOG.filter(
      (l) => l.id !== config.layoutId && !seenLayouts.includes(l.id)
    );
    let nextSeen = seenLayouts;
    if (unseen.length === 0) {
      unseen = LAYOUT_CATALOG.filter((l) => l.id !== config.layoutId);
      nextSeen = [config.layoutId];
    }

    const nextLayout =
      unseen[Math.floor(Math.random() * unseen.length)] || LAYOUT_CATALOG[0];
    setSeenLayouts([...nextSeen, nextLayout.id]);

    setConfig((prev) => ({
      ...prev,
      layoutId: nextLayout.id,
      polarity: polarities[Math.floor(Math.random() * polarities.length)],
      characterVisualId: pickDifferent(charScenes, prev.characterVisualId),
      primaryVisualId: pickDifferent(
        cameraAssets.length ? cameraAssets : assets,
        prev.primaryVisualId
      ),
      secondaryVisualId: pickDifferent(
        sceneAssets.length ? sceneAssets : assets,
        prev.secondaryVisualId
      ),
      tertiaryVisualId: pickDifferent(
        sceneAssets.length ? sceneAssets : assets,
        prev.tertiaryVisualId
      ),
      photoTone: prev.includeMascot ? "natural" : "silver-contrast",
      accentPattern: prev.seed % 2 === 0 ? "halftone" : "grid",
      seed: prev.seed + 1,
    }));
  };

  const handleDownload = async (format: "png" | "jpeg") => {
    if (!logos) return;
    const offscreen = document.createElement("canvas");
    const [pImg, sImg, tImg, qImg, charSceneImg, charCutoutImg, slideImg] =
      await loadAssetsForRender();

    await renderPostToCanvas(
      offscreen,
      content,
      config,
      logos,
      pImg,
      sImg,
      tImg,
      qImg,
      charSceneImg,
      charCutoutImg,
      slideImg,
      exportScale
    );

    const mime = format === "png" ? "image/png" : "image/jpeg";
    const dataUrl = offscreen.toDataURL(mime, 0.96);
    const link = document.createElement("a");
    const prefix =
      config.mode === "carousel"
        ? `lensara-carousel-slide-${config.activeSlideIndex + 1}`
        : `lensara-${config.layoutId}`;
    link.download = `${prefix}-${config.aspect}-${Date.now()}.${
      format === "png" ? "png" : "jpg"
    }`;
    link.href = dataUrl;
    link.click();
  };

  const handleDownloadAllSlides = async () => {
    if (!logos || isExportingAll) return;
    setIsExportingAll(true);
    try {
      for (let i = 0; i < content.carouselSlides.length; i++) {
        const offscreen = document.createElement("canvas");
        const [pImg, sImg, tImg, qImg, charSceneImg, charCutoutImg, slideImg] =
          await loadAssetsForRender(i);
        await renderPostToCanvas(
          offscreen,
          content,
          { ...config, mode: "carousel", activeSlideIndex: i },
          logos,
          pImg,
          sImg,
          tImg,
          qImg,
          charSceneImg,
          charCutoutImg,
          slideImg,
          exportScale
        );
        const link = document.createElement("a");
        link.download = `lensara-carousel-slide-0${i + 1}-${config.aspect}.png`;
        link.href = offscreen.toDataURL("image/png", 0.96);
        link.click();
        await new Promise((r) => setTimeout(r, 220));
      }
    } finally {
      setIsExportingAll(false);
    }
  };

  const handleUploadAsset = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const newAsset: MediaAsset = {
        id: `custom-${Date.now()}`,
        label: file.name.slice(0, 18),
        category: "custom",
        src: reader.result,
        removeWhiteBg: false,
      };
      setAssets((prev) => [newAsset, ...prev]);
      setConfig((prev) => ({
        ...prev,
        secondaryVisualId: newAsset.id,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = CAMPAIGN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    pushCurrentToHistory();
    setContent({ ...preset.content });
    setConfig((prev) => ({
      ...prev,
      layoutId: preset.recommendedLayout,
      activeSlideIndex: 0,
    }));
  };

  const handleAiApply = (
    generated: Partial<PostContent> & {
      recommendedLayout?: LayoutId;
      polarity?: ThemePolarity;
      carouselSlides?: Partial<CarouselSlide>[];
    }
  ) => {
    pushCurrentToHistory();
    const styles: CarouselTemplateStyle[] = [
      "cover-scene",
      "tip-cutout",
      "tip-split",
      "tip-monitor",
      "cta-closing",
    ];
    const visualOrder = [
      "char-entrance",
      "char-cutout",
      "char-cutout",
      "char-cutout",
      "char-control-room",
    ];

    setContent((prev) => ({
      ...prev,
      kicker: generated.kicker || prev.kicker,
      headline: generated.headline || prev.headline,
      subheadline: generated.subheadline || prev.subheadline,
      description: generated.description || prev.description,
      services:
        Array.isArray(generated.services) && generated.services.length > 0
          ? generated.services.slice(0, 6)
          : prev.services,
      ctaLabel: generated.ctaLabel || prev.ctaLabel,
      carouselSlides:
        Array.isArray(generated.carouselSlides) && generated.carouselSlides.length >= 3
          ? generated.carouselSlides.slice(0, 5).map((s, idx) => ({
              id: `ai-slide-${idx + 1}`,
              badge: s.badge || `STEP 0${idx + 1}`,
              headline: s.headline || prev.headline,
              body: s.body || prev.description,
              bullets:
                Array.isArray(s.bullets) && s.bullets.length > 0
                  ? s.bullets.slice(0, 2)
                  : prev.services.slice(0, 2),
              visualId: visualOrder[idx] || "char-cutout",
              templateStyle: styles[idx] || "tip-cutout",
            }))
          : prev.carouselSlides,
    }));

    const matched = generated.recommendedLayout
      ? LAYOUT_CATALOG.find((l) => l.id === generated.recommendedLayout)
      : undefined;

    setConfig((prev) => ({
      ...prev,
      layoutId: matched ? matched.id : prev.layoutId,
      polarity:
        generated.polarity === "dark" || generated.polarity === "light"
          ? generated.polarity
          : prev.polarity,
      activeSlideIndex: 0,
    }));
  };

  const dims = ASPECT_DIMENSIONS[config.aspect];
  const activeLayoutMeta = LAYOUT_CATALOG.find((l) => l.id === config.layoutId);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-100 text-zinc-950">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="h-16 bg-white border-b border-zinc-200 px-6 flex items-center justify-between gap-8 shrink-0">
        <a
          href="/"
          className="font-display text-xl font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
        >
          Lensara Post Studio
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
          <button
            type="button"
            onClick={() => setActiveTab("content")}
            className={`hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "content" ? "text-zinc-950 underline underline-offset-4" : ""
            }`}
          >
            Post Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("design")}
            className={`hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "design" ? "text-zinc-950 underline underline-offset-4" : ""
            }`}
          >
            IG & FB Layouts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ai")}
            className={`hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "ai" ? "text-zinc-950 underline underline-offset-4" : ""
            }`}
          >
            AI & Competitor Match
          </button>
          <button
            type="button"
            onClick={() => setContent(DEFAULT_POST_CONTENT)}
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset Copy
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {config.mode === "carousel" && (
            <button
              type="button"
              onClick={handleDownloadAllSlides}
              disabled={isExportingAll}
              className="px-3.5 py-2 text-xs font-semibold text-zinc-950 bg-white border border-zinc-300 rounded-lg hover:border-zinc-950 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Layers className="w-3.5 h-3.5" />
              {isExportingAll ? "Exporting..." : "Download All 5 Slides"}
            </button>
          )}
          <button
            type="button"
            onClick={() => handleDownload("png")}
            className="px-4 py-2 text-xs font-semibold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {config.mode === "carousel"
              ? `Download Slide ${config.activeSlideIndex + 1}`
              : "Download PNG"}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <StudioSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          content={content}
          onContentChange={setContent}
          config={config}
          onConfigChange={setConfig}
          assets={assets}
          onUploadAsset={handleUploadAsset}
          onApplyPreset={handleApplyPreset}
          onAiApply={handleAiApply}
        />

        {/* Right Live Canvas Stage */}
        <main className="flex-1 flex flex-col min-w-0 lg:h-[calc(100vh-64px)] overflow-y-auto">
          {/* Stage Action Bar */}
          <div className="bg-white border-b border-zinc-200 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={handleGenerateNewDesign}
                className="px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Generate New Design
              </button>

              <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 truncate">
                <span className="font-medium text-zinc-900 truncate">
                  {config.mode === "carousel"
                    ? `Carousel Deck · Slide ${config.activeSlideIndex + 1}/5`
                    : activeLayoutMeta?.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular whitespace-nowrap">
                  {dims.width * exportScale} × {dims.height * exportScale}px
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{dims.platform}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setExportScale(1)}
                  className={`px-2.5 py-1 text-xs font-mono-tabular font-medium rounded-md transition-colors cursor-pointer ${
                    exportScale === 1
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  1x
                </button>
                <button
                  type="button"
                  onClick={() => setExportScale(2)}
                  className={`px-2.5 py-1 text-xs font-mono-tabular font-medium rounded-md transition-colors cursor-pointer ${
                    exportScale === 2
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  2x HD
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleDownload("jpeg")}
                className="px-3.5 py-2 text-xs font-semibold text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:border-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Download JPG
              </button>
            </div>
          </div>

          {/* Centered Canvas Preview Area */}
          <div className="flex-1 stage-grid-bg p-6 lg:p-10 flex flex-col items-center justify-center min-h-[460px]">
            <div className="relative flex items-center justify-center max-w-full">
              <canvas
                ref={previewCanvasRef}
                className="max-h-[62vh] max-w-full w-auto h-auto rounded-md shadow-xl border border-zinc-300 bg-white"
              />
              {(!logos || isRendering) && (
                <div className="absolute inset-0 bg-white/75 flex items-center justify-center rounded-md">
                  <span className="text-xs font-semibold text-zinc-800">
                    Rendering high-resolution canvas...
                  </span>
                </div>
              )}
            </div>

            {/* Carousel Slide Switcher Bar */}
            {config.mode === "carousel" && (
              <div className="mt-5 flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-zinc-200 shadow-sm">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      activeSlideIndex: Math.max(0, prev.activeSlideIndex - 1),
                    }))
                  }
                  disabled={config.activeSlideIndex <= 0}
                  className="p-1.5 text-zinc-700 hover:text-zinc-950 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {content.carouselSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, activeSlideIndex: idx }))
                      }
                      className={`px-3 py-1 rounded-md text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        config.activeSlideIndex === idx
                          ? "bg-zinc-950 text-white"
                          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      }`}
                    >
                      {idx === 0
                        ? "01 Cover"
                        : idx === content.carouselSlides.length - 1
                        ? `0${idx + 1} Offer`
                        : `0${idx + 1} Slide`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      activeSlideIndex: Math.min(
                        content.carouselSlides.length - 1,
                        prev.activeSlideIndex + 1
                      ),
                    }))
                  }
                  disabled={config.activeSlideIndex >= content.carouselSlides.length - 1}
                  className="p-1.5 text-zinc-700 hover:text-zinc-950 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Brand Lockup Strip verifying both Black & White supplied logos */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
              <div className="flex items-center gap-2">
                <img
                  src={BLACK_LOGO_PATH}
                  alt="Lensara Black Logo"
                  referrerPolicy="no-referrer"
                  className="h-7 w-auto object-contain rounded border border-zinc-200 bg-white px-1.5"
                />
                <span>Light Surface Logo</span>
              </div>
              <span aria-hidden="true">/</span>
              <div className="flex items-center gap-2">
                <img
                  src={WHITE_LOGO_PATH}
                  alt="Lensara White Logo"
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 object-contain rounded border border-zinc-800 bg-zinc-950 p-0.5"
                />
                <span>Dark Surface Logo</span>
              </div>
            </div>
          </div>

          {/* Recent Generated Variations Strip */}
          {history.length > 0 && (
            <div className="bg-white border-t border-zinc-200 px-6 py-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-900">
                  Recent Variations
                </span>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setConfig(item.config)}
                    className="group shrink-0 flex flex-col items-start gap-1 text-left cursor-pointer"
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.layoutName}
                      className="h-14 w-auto rounded border border-zinc-200 group-hover:border-zinc-950 transition-colors"
                    />
                    <span className="text-[11px] font-medium text-zinc-600 group-hover:text-zinc-950 max-w-[96px] truncate">
                      {item.layoutName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
