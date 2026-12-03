import React, { useState } from "react";
import {
  Camera,
  Check,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Plus,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Upload,
  UserCheck,
} from "lucide-react";
import { CAMPAIGN_PRESETS } from "../data/presets";
import {
  ASPECT_DIMENSIONS,
  LAYOUT_CATALOG,
  type AccentPattern,
  type AspectFormat,
  type CarouselSlide,
  type CarouselTemplateStyle,
  type DesignConfig,
  type LayoutId,
  type LogoStyle,
  type MediaAsset,
  type PhotoTone,
  type PostContent,
  type PostMode,
  type ThemePolarity,
} from "../types/post";

export type EditorTab = "content" | "design" | "ai";

interface StudioSidebarProps {
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  content: PostContent;
  onContentChange: (next: PostContent) => void;
  config: DesignConfig;
  onConfigChange: (next: DesignConfig) => void;
  assets: MediaAsset[];
  onUploadAsset: (file: File) => void;
  onApplyPreset: (presetId: string) => void;
  onAiApply: (
    generated: Partial<PostContent> & {
      recommendedLayout?: LayoutId;
      polarity?: ThemePolarity;
      carouselSlides?: Partial<CarouselSlide>[];
    }
  ) => void;
}

const SLIDE_STYLE_OPTIONS: { id: CarouselTemplateStyle; label: string }[] = [
  { id: "cover-scene", label: "Full-Bleed Scene" },
  { id: "tip-cutout", label: "3D Cutout Pose" },
  { id: "tip-split", label: "Site + 3D Cutout" },
  { id: "tip-monitor", label: "4-Cam + 3D Pose" },
  { id: "cta-closing", label: "Closing Offer" },
];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  activeTab,
  onTabChange,
  content,
  onContentChange,
  config,
  onConfigChange,
  assets,
  onUploadAsset,
  onApplyPreset,
  onAiApply,
}) => {
  const [brief, setBrief] = useState(
    "Create a 5-step security post & carousel for US gas stations and warehouses with a 5-day free trial."
  );
  const [region, setRegion] = useState("United States & Global");
  const [industries, setIndustries] = useState("Gas Stations, Stores & Warehouses");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [refPreview, setRefPreview] = useState<string | null>(null);
  const [refNotes, setRefNotes] = useState("");
  const [refLoading, setRefLoading] = useState(false);
  const [refError, setRefError] = useState<string | null>(null);

  const characterAssets = assets.filter((a) => a.category === "character");
  const otherAssets = assets.filter((a) => a.category !== "character");

  const activeSlideIdx = Math.max(
    0,
    Math.min(content.carouselSlides.length - 1, config.activeSlideIndex)
  );
  const activeSlide = content.carouselSlides[activeSlideIdx];

  const updateField = <K extends keyof PostContent>(key: K, value: PostContent[K]) => {
    onContentChange({ ...content, [key]: value });
  };

  const updateSlide = (patch: Partial<CarouselSlide>) => {
    const nextSlides = content.carouselSlides.map((slide, idx) =>
      idx === activeSlideIdx ? { ...slide, ...patch } : slide
    );
    updateField("carouselSlides", nextSlides);
  };

  const updateSlideBullet = (bulletIdx: number, val: string) => {
    if (!activeSlide) return;
    const nextBullets = [...activeSlide.bullets];
    nextBullets[bulletIdx] = val;
    updateSlide({ bullets: nextBullets });
  };

  const updateService = (index: number, value: string) => {
    const next = [...content.services];
    next[index] = value;
    updateField("services", next);
  };

  const addService = () => {
    if (content.services.length >= 6) return;
    updateField("services", [...content.services, "24/7 Live Operator Support"]);
  };

  const removeService = (index: number) => {
    if (content.services.length <= 1) return;
    updateField(
      "services",
      content.services.filter((_, i) => i !== index)
    );
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, region, targetAudience: industries }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not generate copy.");
      }
      onAiApply(data);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Failed to generate post copy.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleReferenceFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRefPreview(reader.result);
        setRefError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeReference = async () => {
    if (!refPreview) return;
    setRefLoading(true);
    setRefError(null);
    try {
      const res = await fetch("/api/analyze-reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: refPreview, notes: refNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not analyze screenshot.");
      }
      onAiApply(data);
    } catch (err: unknown) {
      setRefError(
        err instanceof Error ? err.message : "Failed to analyze competitor screenshot."
      );
    } finally {
      setRefLoading(false);
    }
  };

  return (
    <aside className="w-full lg:w-[420px] xl:w-[440px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-col lg:h-[calc(100vh-64px)]">
      {/* Segmented Mode Tabs */}
      <div className="px-5 pt-4 pb-3 border-b border-zinc-200 space-y-2.5">
        <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-100 rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange("content")}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "content"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <TypeIcon className="w-3.5 h-3.5" />
            Details
          </button>
          <button
            type="button"
            onClick={() => onTabChange("design")}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "design"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            IG & FB Layouts
          </button>
          <button
            type="button"
            onClick={() => onTabChange("ai")}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "ai"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI & Match
          </button>
        </div>

        {/* Single Post vs Carousel Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-lg">
          {(
            [
              { id: "single", label: "Single Post" },
              { id: "carousel", label: "Carousel (5 Slides)" },
            ] as { id: PostMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onConfigChange({ ...config, mode: m.id })}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                config.mode === m.id
                  ? "bg-zinc-950 text-white shadow-sm"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              {m.id === "carousel" && <Layers className="w-3.5 h-3.5" />}
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {activeTab === "content" && (
          <>
            {/* Quick Industry Presets */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900">Quick Campaign Presets</h2>
                <span className="text-xs text-zinc-500">Single + Carousel</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CAMPAIGN_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset.id)}
                    className="text-left px-3 py-2 rounded-lg border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-colors text-xs font-medium text-zinc-800 truncate cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            <hr className="border-zinc-200" />

            {config.mode === "carousel" && activeSlide ? (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-zinc-900">
                    Carousel Slide {activeSlideIdx + 1} of {content.carouselSlides.length}
                  </h2>
                  <span className="text-xs font-mono-tabular text-zinc-500">
                    3D Mascot Enabled
                  </span>
                </div>

                {/* Slide Selector Tabs */}
                <div className="grid grid-cols-5 gap-1.5">
                  {content.carouselSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => onConfigChange({ ...config, activeSlideIndex: idx })}
                      className={`py-1.5 rounded-md text-xs font-mono-tabular font-semibold border transition-colors cursor-pointer ${
                        idx === activeSlideIdx
                          ? "bg-zinc-950 border-zinc-950 text-white"
                          : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Slide Badge / Step Label
                  </label>
                  <input
                    type="text"
                    value={activeSlide.badge}
                    onChange={(e) => updateSlide({ badge: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Slide Headline
                  </label>
                  <input
                    type="text"
                    value={activeSlide.headline}
                    onChange={(e) => updateSlide({ headline: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-semibold bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Slide Copy
                  </label>
                  <textarea
                    rows={3}
                    value={activeSlide.body}
                    onChange={(e) => updateSlide({ body: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-zinc-600">
                    Slide Key Points
                  </label>
                  {activeSlide.bullets.slice(0, 2).map((bullet, bIdx) => (
                    <input
                      key={bIdx}
                      type="text"
                      value={bullet}
                      onChange={(e) => updateSlideBullet(bIdx, e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                    Slide Visual Style
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SLIDE_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSlide({ templateStyle: opt.id })}
                        className={`px-2.5 py-1.5 rounded-md border text-xs font-medium text-left transition-colors cursor-pointer ${
                          activeSlide.templateStyle === opt.id
                            ? "bg-zinc-950 border-zinc-950 text-white"
                            : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                    Slide Character Pose / Scene
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {characterAssets.map((asset) => {
                      const active = activeSlide.visualId === asset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => updateSlide({ visualId: asset.id })}
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? "border-zinc-950 bg-zinc-50"
                              : "border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          <img
                            src={asset.src}
                            alt={asset.label}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded object-cover bg-zinc-100 shrink-0"
                          />
                          <span className="text-xs font-medium text-zinc-800 truncate flex-1">
                            {asset.label.replace("3D Specialist · ", "")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            ) : (
              <>
                {/* Core Headline & Copy (Single Post) */}
                <section className="space-y-3.5">
                  <h2 className="text-xs font-semibold text-zinc-900">Headline & Message</h2>

                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Main Headline
                    </label>
                    <input
                      type="text"
                      value={content.headline}
                      onChange={(e) => updateField("headline", e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 font-semibold"
                      placeholder="5 STEPS TO PROTECT YOUR BUSINESS"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Target Audience / Subheadline
                    </label>
                    <input
                      type="text"
                      value={content.subheadline}
                      onChange={(e) => updateField("subheadline", e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                      placeholder="FOR GAS STATIONS, STORES & WAREHOUSES"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-zinc-600 mb-1">
                        Top Kicker
                      </label>
                      <input
                        type="text"
                        value={content.kicker}
                        onChange={(e) => updateField("kicker", e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-600 mb-1">
                        CTA Button Label
                      </label>
                      <input
                        type="text"
                        value={content.ctaLabel}
                        onChange={(e) => updateField("ctaLabel", e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={content.description}
                      onChange={(e) => updateField("description", e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 resize-none"
                    />
                  </div>
                </section>

                <hr className="border-zinc-200" />

                {/* Services Checklist */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-zinc-900">Service Highlights</h2>
                    <button
                      type="button"
                      onClick={addService}
                      disabled={content.services.length >= 6}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:text-zinc-600 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Point
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={content.servicesHeader}
                      onChange={(e) => updateField("servicesHeader", e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>

                  <div className="space-y-2">
                    {content.services.map((srv, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-mono-tabular text-zinc-400 w-4">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={srv}
                          onChange={(e) => updateService(idx, e.target.value)}
                          className="flex-1 px-2.5 py-1.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                        />
                        <button
                          type="button"
                          onClick={() => removeService(idx)}
                          disabled={content.services.length <= 1}
                          aria-label="Remove service line"
                          className="p-1.5 text-zinc-400 hover:text-zinc-950 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            <hr className="border-zinc-200" />

            {/* Contact Details */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold text-zinc-900">Contact & Region</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={content.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Region Label
                  </label>
                  <input
                    type="text"
                    value={content.locationBadge}
                    onChange={(e) => updateField("locationBadge", e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={content.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Website URL
                </label>
                <input
                  type="text"
                  value={content.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                />
              </div>
            </section>
          </>
        )}

        {activeTab === "design" && (
          <>
            {/* Format / Dimensions (Instagram & Facebook Only) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900">
                  Instagram & Facebook Post Size
                </h2>
                <span className="text-xs text-zinc-500">4 Formats</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ASPECT_DIMENSIONS) as AspectFormat[]).map((key) => {
                  const info = ASPECT_DIMENSIONS[key];
                  const active = config.aspect === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onConfigChange({ ...config, aspect: key })}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-zinc-950 border-zinc-950 text-white"
                          : "bg-white border-zinc-200 text-zinc-800 hover:border-zinc-400"
                      }`}
                    >
                      <div className="text-xs font-semibold">{info.label}</div>
                      <div
                        className={`text-xs font-mono-tabular mt-0.5 ${
                          active ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {info.ratioText}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-zinc-200" />

            {/* 3D Mascot Character Controls */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900">
                  3D Security Mascot Character
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    onConfigChange({ ...config, includeMascot: !config.includeMascot })
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    config.includeMascot
                      ? "bg-zinc-950 border-zinc-950 text-white"
                      : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-950"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  {config.includeMascot ? "Mascot Active" : "Mascot Off"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {characterAssets.map((asset) => {
                  const active = config.characterVisualId === asset.id;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          ...config,
                          characterVisualId: asset.id,
                          includeMascot: true,
                        })
                      }
                      className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? "border-zinc-950 bg-zinc-50"
                          : "border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      <img
                        src={asset.src}
                        alt={asset.label}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded object-cover bg-zinc-100 shrink-0"
                      />
                      <span className="text-xs font-medium text-zinc-800 truncate flex-1">
                        {asset.label.replace("3D Specialist · ", "")}
                      </span>
                      {active && <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-zinc-200" />

            {/* Template Layout Catalog (Single Post mode) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900">
                  Fresh Layouts ({LAYOUT_CATALOG.length})
                </h2>
                <span className="text-xs text-zinc-500">Black & White Theme</span>
              </div>
              <div className="space-y-2">
                {LAYOUT_CATALOG.map((layout) => {
                  const selected =
                    config.mode === "single" && config.layoutId === layout.id;
                  return (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          ...config,
                          mode: "single",
                          layoutId: layout.id,
                        })
                      }
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? "bg-zinc-950 border-zinc-950 text-white"
                          : "bg-white border-zinc-200 hover:border-zinc-400 text-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{layout.name}</span>
                        <span
                          className={`text-xs ${
                            selected ? "text-zinc-300" : "text-zinc-500"
                          }`}
                        >
                          {layout.category}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          selected ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {layout.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-zinc-200" />

            {/* Polarity, Logo & Photo Tone */}
            <section className="space-y-3.5">
              <h2 className="text-xs font-semibold text-zinc-900">Monochrome Controls</h2>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Background Polarity
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-lg">
                  {(
                    [
                      { id: "auto", label: "Auto Mix" },
                      { id: "light", label: "Crisp Light" },
                      { id: "dark", label: "Obsidian Dark" },
                    ] as { id: ThemePolarity; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onConfigChange({ ...config, polarity: item.id })}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.polarity === item.id
                          ? "bg-white text-zinc-950 shadow-sm"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Lensara Logo Version
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-lg">
                  {(
                    [
                      { id: "auto", label: "Auto Contrast" },
                      { id: "black", label: "Black Logo" },
                      { id: "white", label: "White Logo" },
                    ] as { id: LogoStyle; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onConfigChange({ ...config, logoStyle: item.id })}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.logoStyle === item.id
                          ? "bg-white text-zinc-950 shadow-sm"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Visual Color Grading
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-lg">
                  {(
                    [
                      { id: "natural", label: "Vibrant 3D" },
                      { id: "silver-contrast", label: "Silver Slate" },
                      { id: "monochrome", label: "B&W Crisp" },
                    ] as { id: PhotoTone; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onConfigChange({ ...config, photoTone: item.id })}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.photoTone === item.id
                          ? "bg-white text-zinc-950 shadow-sm"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Geometric Accent Pattern
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-lg">
                  {(
                    [
                      { id: "auto", label: "Auto" },
                      { id: "halftone", label: "Halftone" },
                      { id: "none", label: "Minimal" },
                    ] as { id: AccentPattern; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onConfigChange({ ...config, accentPattern: item.id })}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.accentPattern === item.id
                          ? "bg-white text-zinc-950 shadow-sm"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <hr className="border-zinc-200" />

            {/* Media Slots */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900">Camera & Site Visuals</h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 hover:text-zinc-600 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadAsset(file);
                    }}
                  />
                </label>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Hardware Camera Cutout
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {otherAssets.map((asset) => {
                      const active = config.primaryVisualId === asset.id;
                      return (
                        <button
                          key={`p-${asset.id}`}
                          type="button"
                          onClick={() =>
                            onConfigChange({ ...config, primaryVisualId: asset.id })
                          }
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? "border-zinc-950 bg-zinc-50"
                              : "border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          <img
                            src={asset.src}
                            alt={asset.label}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded object-cover bg-zinc-100 shrink-0"
                          />
                          <span className="text-xs font-medium text-zinc-800 truncate flex-1">
                            {asset.label}
                          </span>
                          {active && <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Site / Control Room Photo
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {otherAssets.map((asset) => {
                      const active = config.secondaryVisualId === asset.id;
                      return (
                        <button
                          key={`s-${asset.id}`}
                          type="button"
                          onClick={() =>
                            onConfigChange({ ...config, secondaryVisualId: asset.id })
                          }
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? "border-zinc-950 bg-zinc-50"
                              : "border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          <img
                            src={asset.src}
                            alt={asset.label}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded object-cover bg-zinc-100 shrink-0"
                          />
                          <span className="text-xs font-medium text-zinc-800 truncate flex-1">
                            {asset.label}
                          </span>
                          {active && <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "ai" && (
          <div className="space-y-6">
            {/* Competitor Screenshot Matcher */}
            <section className="space-y-3">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-zinc-950">
                  Match a Competitor Post Screenshot
                </h2>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Upload any competitor Instagram/Facebook screenshot. The studio builds both a
                  Single Post and a 5-Slide Carousel starring your 3D Lensara character in your
                  Black & White palette.
                </p>
              </div>

              <label className="flex flex-col items-center justify-center gap-2 p-4 border border-dashed border-zinc-300 rounded-lg bg-zinc-50 hover:border-zinc-950 transition-colors cursor-pointer">
                {refPreview ? (
                  <img
                    src={refPreview}
                    alt="Competitor post preview"
                    className="max-h-36 w-auto rounded border border-zinc-200 object-contain"
                  />
                ) : (
                  <>
                    <Camera className="w-5 h-5 text-zinc-500" />
                    <span className="text-xs font-medium text-zinc-700">
                      Upload Competitor Post Screenshot
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleReferenceFile(file);
                  }}
                />
              </label>

              {refPreview && (
                <>
                  <input
                    type="text"
                    value={refNotes}
                    onChange={(e) => setRefNotes(e.target.value)}
                    placeholder="Optional note (e.g. target Texas gas stations)"
                    className="w-full px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                  {refError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                      {refError}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleAnalyzeReference}
                    disabled={refLoading}
                    className="w-full py-2.5 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {refLoading
                      ? "Analyzing Competitor Style..."
                      : "Generate Post & Carousel Like This"}
                  </button>
                </>
              )}
            </section>

            <hr className="border-zinc-200" />

            {/* Prompt-based AI Writer */}
            <form onSubmit={handleAiGenerate} className="space-y-3.5">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-zinc-950">
                  Write Fresh Copy + 5-Slide Carousel
                </h2>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Describe your campaign goal to generate both Single Post copy and a 5-slide
                  educational carousel featuring the 3D specialist.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Campaign Brief
                </label>
                <textarea
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Target Region
                  </label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Target Businesses
                  </label>
                  <input
                    type="text"
                    value={industries}
                    onChange={(e) => setIndustries(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              {aiError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {aiError}
                </div>
              )}

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full py-2.5 px-4 bg-white border border-zinc-950 hover:bg-zinc-950 hover:text-white text-zinc-950 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiLoading ? "Generating Fresh Post..." : "Write Copy & Design Post"}
              </button>

              <div className="pt-1 flex items-center gap-2 text-xs text-zinc-500">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Color theme stays locked to Lensara Black & White.</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
};
