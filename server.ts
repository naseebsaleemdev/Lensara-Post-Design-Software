import "dotenv/config";
import http from "http";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "10mb" }));

interface GeneratePostBody {
  brief?: string;
  region?: string;
  targetAudience?: string;
  tone?: string;
}

interface AnalyzeReferenceBody {
  imageDataUrl?: string;
  notes?: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function extractFriendlyError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : "Failed to contact AI service.";
  let status = 500;
  let message = raw;

  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.code && typeof parsed.error.code === "number") {
      status = parsed.error.code;
    }
    if (parsed?.error?.message) {
      message = String(parsed.error.message);
    }
  } catch {
    if (raw.includes("503") || raw.includes("UNAVAILABLE")) status = 503;
    else if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) status = 429;
  }

  if (status === 503) {
    message =
      "AI service is temporarily busy right now. Please try again in a few seconds (you can still use 'Generate New Design' and Presets instantly).";
  }
  return { status, message };
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("500") ||
    msg.includes("ECONNRESET") ||
    msg.includes("ETIMEDOUT")
  );
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["models"]["generateContent"]>[0]
) {
  const attempts = [
    { model: "gemini-4-hydrogen", delay: 0 },
    { model: "gemini-4-hydrogen", delay: 800 },
    { model: "gemini-4-hydrogen", delay: 1800 },
    { model: "gemini-3.1-flash-lite", delay: 600 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delay > 0) await sleep(attempt.delay);
    try {
      return await ai.models.generateContent({
        ...params,
        model: attempt.model,
      });
    } catch (err: unknown) {
      lastError = err;
      if (!isTransientError(err)) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.post("/api/generate-post", async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment secrets.",
      });
      return;
    }

    const body = (req.body || {}) as GeneratePostBody;
    const brief = (body.brief || "").trim();
    const region = (body.region || "US & Global").trim();
    const targetAudience = (body.targetAudience || "Gas Stations, Stores & Warehouses").trim();

    if (!brief) {
      res.status(400).json({ error: "Please enter a brief or topic for the post." });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = [
      "You are the senior B2B marketing copywriter for Lensara Security ('Smarter Eyes for Safer Spaces.'), a 24/7 remote CCTV monitoring company serving clients in the United States and globally.",
      `Target Region: ${region}`,
      `Target Industries: ${targetAudience}`,
      `User Campaign Brief: ${brief}`,
      "Generate crisp, high-converting social media poster copy PLUS a 5-slide carousel script featuring Lensara's 3D monitoring specialist mascot.",
      "Rules:",
      "- kicker: 2-4 words max (e.g. '24/7 REMOTE MONITORING', 'US & GLOBAL COVERAGE').",
      "- headline: 2-5 powerful words max (e.g. '5 STEPS TO PROTECT BUSINESS', 'CCTV MONITORING').",
      "- subheadline: 3-6 words max (e.g. 'FOR GAS STATIONS, STORES & WAREHOUSES').",
      "- description: 1-2 short punchy sentences (max 140 characters total).",
      "- services: 4 to 6 concise bullet points (each 3-6 words max).",
      "- ctaLabel: 2-4 uppercase words (e.g. '5-DAY FREE TRIAL', 'BOOK FREE AUDIT').",
      "- recommendedLayout: pick one best matching layout ID from: 'char-editorial-scene', 'char-cutout-spotlight', 'char-split-showcase', 'multi-feed-wall', 'agency-spotlight', 'angled-diagonal-pro', 'hero-scrim-hook', 'compare-value', 'bento-mosaic', 'circular-portal', 'duotone-ribbon', 'floating-glass-card', 'minimal-swiss-poster'.",
      "- carouselSlides: exactly 5 slides: Slide 1 cover hook, Slides 2-4 actionable tips/benefits, Slide 5 closing 5-Day Free Trial CTA. Each slide has badge (e.g. 'STEP 01'), headline (3-5 uppercase words), body (max 125 chars), and bullets (2 short points).",
    ].join("\n");

    const response = await generateContentWithRetry(ai, {
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            kicker: { type: Type.STRING },
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
            description: { type: Type.STRING },
            services: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            ctaLabel: { type: Type.STRING },
            recommendedLayout: { type: Type.STRING },
            carouselSlides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  badge: { type: Type.STRING },
                  headline: { type: Type.STRING },
                  body: { type: Type.STRING },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["badge", "headline", "body", "bullets"],
              },
            },
          },
          required: [
            "kicker",
            "headline",
            "subheadline",
            "description",
            "services",
            "ctaLabel",
            "recommendedLayout",
            "carouselSlides",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      res.status(502).json({ error: "Model returned an empty response." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    const { status, message } = extractFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/analyze-reference", async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(500).json({
        error: "GEMINI_API_KEY is not configured in environment secrets.",
      });
      return;
    }

    const body = (req.body || {}) as AnalyzeReferenceBody;
    const dataUrl = (body.imageDataUrl || "").trim();
    const notes = (body.notes || "").trim();

    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: "Please upload a valid PNG or JPG screenshot." });
      return;
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const textPrompt = [
      "Analyze this competitor social media post screenshot for a CCTV / security company.",
      "Do NOT copy the competitor's brand name or colors. Instead, adapt the visual composition structure, hook style, and B2B offer angle for Lensara Security ('Smarter Eyes for Safer Spaces.'), serving US & Global Gas Stations, Stores, and Warehouses in a strict Black & White monochrome aesthetic.",
      "If the screenshot shows a 3D animated character / mascot pointing or presenting, prioritize 'char-editorial-scene', 'char-cutout-spotlight', or 'char-split-showcase'.",
      notes ? `Extra user instructions: ${notes}` : "",
      "Return JSON with:",
      "- kicker: 2-4 words max",
      "- headline: 2-5 punchy uppercase words max",
      "- subheadline: 3-6 uppercase words max",
      "- description: max 140 chars concise copy",
      "- services: 4-5 concise bullet points (3-6 words each)",
      "- ctaLabel: 2-4 uppercase words",
      "- recommendedLayout: closest structural match from ['char-editorial-scene', 'char-cutout-spotlight', 'char-split-showcase', 'multi-feed-wall', 'agency-spotlight', 'angled-diagonal-pro', 'hero-scrim-hook', 'compare-value', 'bento-mosaic', 'circular-portal', 'duotone-ribbon', 'floating-glass-card', 'minimal-swiss-poster']",
      "- polarity: 'dark' if the competitor post is dark/black-heavy, or 'light' if it is light/white-heavy",
      "- carouselSlides: 5 cohesive slides matching the competitor's topic (Slide 1 hook, Slides 2-4 numbered tips, Slide 5 CTA)",
    ]
      .filter(Boolean)
      .join("\n");

    const response = await generateContentWithRetry(ai, {
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: textPrompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            kicker: { type: Type.STRING },
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
            description: { type: Type.STRING },
            services: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            ctaLabel: { type: Type.STRING },
            recommendedLayout: { type: Type.STRING },
            polarity: { type: Type.STRING },
            carouselSlides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  badge: { type: Type.STRING },
                  headline: { type: Type.STRING },
                  body: { type: Type.STRING },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["badge", "headline", "body", "bullets"],
              },
            },
          },
          required: [
            "kicker",
            "headline",
            "subheadline",
            "description",
            "services",
            "ctaLabel",
            "recommendedLayout",
            "polarity",
            "carouselSlides",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      res.status(502).json({ error: "Model returned an empty response." });
      return;
    }

    res.json(JSON.parse(rawText));
  } catch (err: unknown) {
    const { status, message } = extractFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Lensara Post Studio running at http://localhost:${PORT}`);
  });
}

startServer();
