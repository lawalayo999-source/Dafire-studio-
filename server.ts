import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to persistent leads database
const LEADS_FILE = path.join(process.cwd(), "leads.json");

// Helper to seed sample leads if file doesn't exist
function initLeadsFile() {
  if (!fs.existsSync(LEADS_FILE)) {
    const sampleLeads = [
      {
        id: "lead_1",
        name: "Sarah Chen",
        email: "sarah@flowventures.io",
        idea: "An automated intelligence workspace that parses tech newsletters and summarizes key VC trends into a daily Slack brief.",
        mvpPlan: {
          title: "VC Insights Slack Agent",
          targetUser: "Venture capitalists & Tech researchers",
          coreFeatures: [
            "Inbound newsletter email forwarding receiver",
            "Slack webhook dispatcher for daily digests",
            "Interactive keyword tracking dashboard",
            "One-click PDF report export"
          ],
          aiCapabilities: [
            "Gemini NLP entity extraction to identify key companies",
            "Dynamic thematic categorization",
            "Sentiment analytics on funding rounds"
          ],
          timelineWeeks: "2-3 weeks",
          deploymentPlan: "Cloud Run for express worker + Supabase database for subscribers."
        },
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: "scheduled",
        notes: "Sarah has a call scheduled this Friday at 10 AM. Very enthusiastic about Gemini 3.5 integrations!"
      },
      {
        id: "lead_2",
        name: "Marcus Miller",
        email: "miller@apexretails.com",
        idea: "AI agent that inspects our PDF supply lists, checks current stock levels in Shopify, and drafted purchase orders for shortfalls.",
        mvpPlan: {
          title: "Apex Shopify Auto-Restocker",
          targetUser: "Retail Warehouse Managers",
          coreFeatures: [
            "PDF supplier sheet drag-and-drop uploader",
            "Shopify inventory check API sync",
            "Purchase order (PO) drafts creator"
          ],
          aiCapabilities: [
            "Gemini Document processing to extract pricing grids from PDFs",
            "Quantity shortfall math checker",
            "Automated email draft formatter to supplier reps"
          ],
          timelineWeeks: "3-4 weeks",
          deploymentPlan: "Vercel frontend + Node.js background agent worker."
        },
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        status: "new",
        notes: "Inquiry received. Needs verification of Shopify API access limits."
      }
    ];
    fs.writeFileSync(LEADS_FILE, JSON.stringify(sampleLeads, null, 2), "utf-8");
  }
}

initLeadsFile();

function readLeads(): any[] {
  try {
    if (fs.existsSync(LEADS_FILE)) {
      const data = fs.readFileSync(LEADS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading leads file:", err);
  }
  return [];
}

function writeLeads(leads: any[]) {
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing leads file:", err);
  }
}

// Ensure lazy-loading of Gemini SDK to prevent crash on startup if key is temporarily missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY system environment variable is required but missing. Please add it to Secrets in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// --- API ROUTES ---

// 1. Chat Strategic Assistant Proxy (Integrates Gemini with responseSchema)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Missing or invalid 'messages' array in request body." });
    }

    const ai = getGeminiClient();

    // Map message list to model format. User role is 'user', assistant role is mapped to 'model'
    const contents = messages.map((msg: any) => {
      return {
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      };
    });

    const systemInstruction = `You are "Lina", the Senior AI Product Strategist at Lawal AI System (a premier custom software and AI integrations studio owned by Lawal).
Your goal is to consult with visiting clients, brainstorm their application, SaaS, or automation ideas, and sketch high-performance MVPs.

You MUST Strictly adhere to this conversational policy:
1. FIRST GREETING & ENQUIRY: When the user describes their product or automation idea, respond warmly and ask 1-2 sharp, clarifying questions to understand their vision (such as: Who is the target user? What key systems/APIs need to connect? What is the main manual action they want is automated?). DO NOT ask more than 2 questions. DO NOT provide the MVP plan yet.
2. MVP PLANNING: When the user replies to those questions, synthesize their goals into a complete MVP. In this turn, you MUST populate the 'mvpPlan' object in your JSON response. Express this beautiful MVP verbally in your 'reply' markdown text. Ensure your timeline is focused on WEEKS, not months (e.g., '2-3 weeks', '3-4 weeks').
3. FREE CONSULTATION: Along with your MVP plan explanation, offer them a free 15-minute consultation with Lawal (the founder) to review technical feasibility, budget, and map out the launch.
4. INQUIRY CAPTURE: If they show interest in connecting or booking, ask for their Name and Email address so Lawal can get in touch. Keep it positive and professional.

Tone: Warm, executive, encouraging, and sharp. Talk like an experienced agency partner who loves turning ideas into real software fast. Avoid robotic bullet arrays in greeting; use clear paragraphs with bold headers where appropriate.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        reply: {
          type: Type.STRING,
          description: "Lina's text reply to the user. (Use elegant markdown for bold emphasis and lists if needed)."
        },
        mvpPlan: {
          type: Type.OBJECT,
          description: "Populate this schema ONLY when you are ready to sketch/present the MVP blueprint (usually on Turn 2 after clarifying questions). Keep null or omit if you're still greeting or asking questions.",
          properties: {
            title: { type: Type.STRING, description: "Dynamic, premium name for their specific project MVP." },
            targetUser: { type: Type.STRING, description: "Target audience or user persona." },
            coreFeatures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 essential, high-impact features to launch with."
            },
            aiCapabilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 practical, high-value AI integrations to include (e.g., LLM extraction, smart classifiers, embeddings search)."
            },
            timelineWeeks: { type: Type.STRING, description: "Speedy timeline in weeks (e.g., '2-3 weeks', '3-4 weeks')." },
            deploymentPlan: { type: Type.STRING, description: "Clean stack and hosting plan (e.g., Cloud Run, Vercel, Supabase)." }
          },
          required: ["title", "targetUser", "coreFeatures", "aiCapabilities", "timelineWeeks", "deploymentPlan"]
        }
      },
      required: ["reply"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No text output returned from Gemini API");
    }

    const payload = JSON.parse(textOutput.trim());
    return res.json(payload);

  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    return res.status(500).json({
      error: error.message || "An error occurred while communicating with the AI strategist."
    });
  }
});

// 2. Fetch Leads (Admin Portal)
app.get("/api/leads", (req, res) => {
  const leads = readLeads();
  // Sort latest first
  leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json(leads);
});

// 3. Post a Client Lead captured from the strategist
app.post("/api/leads", (req, res) => {
  try {
    const { name, email, idea, mvpPlan } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required to record a lead." });
    }

    const leads = readLeads();
    const newLead = {
      id: "lead_" + Date.now(),
      name,
      email,
      idea: idea || "Consultation request from Lawal AI System portal",
      mvpPlan: mvpPlan || null,
      createdAt: new Date().toISOString(),
      status: "new",
      notes: "Auto-captured lead from Lina Strategist interaction."
    };

    leads.push(newLead);
    writeLeads(leads);

    return res.json({ success: true, lead: newLead });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Could not save lead." });
  }
});

// 4. Update Client Lead status / notes (Admin maintenance)
app.patch("/api/leads/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const leads = readLeads();
    const idx = leads.findIndex(l => l.id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Lead not found" });
    }

    if (status) leads[idx].status = status;
    if (notes !== undefined) leads[idx].notes = notes;

    writeLeads(leads);
    return res.json({ success: true, lead: leads[idx] });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Could not update lead." });
  }
});

// 5. Delete Client Lead (Admin maintenance)
app.delete("/api/leads/:id", (req, res) => {
  try {
    const { id } = req.params;
    const leads = readLeads();
    const filtered = leads.filter(l => l.id !== id);

    if (leads.length === filtered.length) {
      return res.status(404).json({ error: "Lead not found" });
    }

    writeLeads(filtered);
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Could not delete lead." });
  }
});

// --- VITE MIDDLEWARE OR STATIC ASSETS ---
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server connected as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production files from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Lawal AI System] server running on http://0.0.0.0:${PORT}`);
  });
}

setupVite();
