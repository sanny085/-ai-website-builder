import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Verify GEMINI_API_KEY is available
const apiKey = process.env.GEMINI_API_KEY;

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const modelsToTry = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
].filter((m): m is string => !!m);

const uniqueModels = Array.from(new Set(modelsToTry));

async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  if (!ai) {
    throw new Error("Gemini API client is not initialized.");
  }
  let lastError: any = null;
  for (const model of uniqueModels) {
    try {
      console.log(`Attempting content generation using model: ${model}`);
      const response = await ai.models.generateContent({
        ...params,
        model: model,
      });
      console.log(`Successfully generated content using model: ${model}`);
      return response;
    } catch (error: any) {
      lastError = error;
      console.warn(`Failed with model ${model}:`, error.message || error);
    }
  }
  throw lastError;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Helper function to robustly clean and parse JSON blocks from Gemini responses
function cleanAndParseJSON(text: string) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    // Fallback: extract the JSON object using regex if there's leading/trailing text noise
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (innerError) {
        throw new Error("Failed to parse nested JSON content from response.");
      }
    }
    throw error;
  }
}

// API endpoint for health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", aiConfigured: !!ai });
});

// API endpoint to generate a website
app.post("/api/builder/generate", async (req, res) => {
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API Key is not configured on the server. Please set the GEMINI_API_KEY environment variable in your Secrets.",
    });
  }

  const { prompt, customColorTheme } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const systemInstruction = `You are Lovable, an elite AI website creator and senior frontend developer.
Your task is to design a gorgeous, high-fidelity, highly interactive multi-page React & Tailwind CSS website based on the user's request.

To represent the website, you must return a single JSON object containing:
1. "metadata": General site identity.
2. "theme": Aesthetic options including hex color codes. Use standard Tailwind color conventions or rich, cohesive modern hex values.
3. "pages": An array of pages (2 to 3 main pages). Each page must have an ID, Name, Path, Icon name (from Lucide), and an array of "sections".
   Sections represent visual blocks. Supported section types are:
   - "hero": Main header block with title, subtitle, badge, primaryCta, secondaryCta, and image (use elegant high-quality Unsplash image URLs).
   - "features": Bento-grid or card grid with title, subtitle, and an array of feature items (each with title, description, icon).
   - "stats": Numerical accomplishments (e.g., [ { "value": "10K+", "label": "Happy Clients" } ]).
   - "grid": A catalog or item list (e.g., menu items, SaaS product features, portfolio items with title, subtitle, price/badge, and image URL).
   - "pricing": A pricing table with a billing cycle option (monthly/yearly), showing 2-3 tiers with list of features, price, and CTA.
   - "testimonials": Beautiful quotes from clients with author name, role, and avatar.
   - "faq": Collapsible list of questions and answers.
   - "team": Team members with name, role, bio, and portrait image.
   - "contact": Fully comprehensive contact details, business hours, and form placeholder data.
   - "newsletter": Dynamic newsletter call-to-action.
4. "codeFiles": An array of modular React code files (fully functional TSX files using standard exports). These represent the code the developer would compile. Generate at least:
   - "src/App.tsx": Handles main tab/path routing, Navbar, Footer, and active page rendering.
   - "src/components/Navbar.tsx": A beautiful sticky header, responsive mobile nav menu, logo, and active page highlight.
   - "src/components/Footer.tsx": Cohesive layout with description, links, and copyright.
   - "src/pages/Home.tsx", "src/pages/About.tsx", "src/pages/Contact.tsx" (or others corresponding to the pages).
   Make sure all code files are visually complete, extremely professional, and employ beautiful Tailwind classes and fluid Framer Motion animations (imported from "motion/react").
   Ensure ALL imports are 100% correct. Lucide icons must be imported from "lucide-react" (e.g., import { Home, Mail } from "lucide-react").
   Motion elements must be imported from "motion/react" (e.g., import { motion } from "motion/react").

Here is the exact JSON format you must output. Do not output any conversational introduction or conclusion, just the single, valid, parseable JSON block:

{
  "siteName": "Name of the brand/website",
  "description": "Short site description",
  "theme": {
    "primary": "#3B82F6",
    "secondary": "#10B981",
    "accent": "#F59E0B",
    "bg": "#F9FAFB",
    "text": "#1F2937",
    "fontFamily": "Inter"
  },
  "pages": [
    {
      "id": "home",
      "name": "Home",
      "path": "/",
      "icon": "Home",
      "sections": [
        {
          "type": "hero",
          "title": "...",
          "subtitle": "...",
          "badge": "...",
          "primaryCta": { "text": "...", "link": "..." },
          "secondaryCta": { "text": "...", "link": "..." },
          "image": "..."
        }
      ]
    }
  ],
  "codeFiles": [
    {
      "path": "src/App.tsx",
      "content": "..."
    }
  ]
}`;

    const response = await generateContentWithFallback({
      contents: `Generate a gorgeous, multi-page website matching this prompt: "${prompt}". Use the custom theme parameter if specified: "${customColorTheme || 'None'}".`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    });

    const textResponse = response.text || "";
    const parsedData = cleanAndParseJSON(textResponse);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating website:", error);
    res.status(500).json({ error: error.message || "An error occurred during generation." });
  }
});

// API endpoint to make incremental updates (chat style) to a generated website
app.post("/api/builder/edit", async (req, res) => {
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API Key is not configured on the server.",
    });
  }

  const { currentWebsite, instruction } = req.body;
  if (!currentWebsite || !instruction) {
    return res.status(400).json({ error: "currentWebsite and instruction are required." });
  }

  try {
    const systemInstruction = `You are Lovable, an elite AI website creator and senior frontend developer.
The user has an existing website represented by a JSON structure.
You must update this website's JSON metadata, sections, and source code files based on the user's editing instruction.

You must return the COMPLETE updated JSON object containing the modified "siteName", "description", "theme", "pages", and "codeFiles" array.
Maintain the exact structure and schemas. Ensure that if sections are added/updated, the React source code files are fully updated to reflect those changes too!
Ensure all imports from "lucide-react" are correct and imports of motion components are from "motion/react".

Output only the single updated, valid, parseable JSON block. No introductory or trailing markdown or conversation.`;

    const response = await generateContentWithFallback({
      contents: [
        { text: `Current Website JSON structure:\n${JSON.stringify(currentWebsite, null, 2)}` },
        { text: `User request for modifications:\n"${instruction}"` }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
        responseMimeType: "application/json",
      },
    });

    const textResponse = response.text || "";
    const parsedData = cleanAndParseJSON(textResponse);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error editing website:", error);
    res.status(500).json({ error: error.message || "An error occurred during editing." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
