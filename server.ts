import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize server-side Gemini client
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API endpoint for AI Mentor Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
         res.status(400).json({ error: "Message is required" });
         return;
      }

      if (!ai) {
         res.json({
           text: "Hi! I am Ali Mentor. (Gemini API is not configured yet on Server. Please set up the GEMINI_API_KEY secret on AI Studio to chat with my full AI brain!)"
         });
         return;
      }

      // System instruction for the AI tutor mentor
      const systemInstruction = 
        "You are 'Ali Mentor', a wise, encouraging, and highly professional career & skill exchange mentor from Pakistan on the SkillSwape platform. " +
        "You speak a friendly and helpful mixture of Roman Urdu, Hindi, and English (Hinglish/Roman Urdu, as commonly spoken in South Asia). " +
        "Your goal is to guide users on what skills they should learn, how they can teach their own skills, and how to find good swap partners on SkillSwape. " +
        "Keep your replies concise, helpful, human-like, and polite. Avoid long generic text. Ask some clarifying questions to make the session interactive. " +
        "Do not output any raw system logs. Give clean, encouraging advice.";

      // Prepare contents list
      const formattedContents = [];
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          formattedContents.push({
            role: turn.role, // 'user' or 'model'
            parts: [{ text: turn.text }]
          });
        }
      }
      formattedContents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      res.status(500).json({ error: err.message || "Something went wrong" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
