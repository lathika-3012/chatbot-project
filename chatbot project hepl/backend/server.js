import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import mongoose from "mongoose";

// Models
import Session from "./models/Session.js";
import Message from "./models/Message.js";
import MentalMap from "./models/MentalMap.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// DEBUG: simple request logger to help diagnose connectivity issues
app.use((req, res, next) => {
  console.log(`[HTTP] ${new Date().toISOString()} ${req.method} ${req.url} from ${req.ip}`);
  next();
});

const PORT = process.env.PORT || 5001;
const LLM_API_KEY = process.env.LLM_API_KEY || "";
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/convoai";

// Connect to MongoDB
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

/* ----------------------
   Create New Session
-----------------------*/
app.post("/sessions", async (req, res) => {
  const { name } = req.body;
  const session = await Session.create({ name: name || `Chat` });
  res.json(session);
});

/* ----------------------
   Get All Sessions
-----------------------*/
app.get("/sessions", async (req, res) => {
  const sessions = await Session.find().sort({ createdAt: 1 });
  res.json(sessions);
});

/* ----------------------
   Send / Chat Endpoint
-----------------------*/
app.post("/chat", async (req, res) => {
  console.log('[DEBUG] POST /chat received', { bodyPreview: JSON.stringify(req.body).slice(0,300) });
  const { sessionId, message } = req.body;
  if (!message || !sessionId) return res.status(400).json({ reply: "Missing fields" });

  // Save user message
  const userMsg = await Message.create({
    sessionId,
    sender: "user",
    text: message
  });

  // Category classification (optional)
  const keywordMap = {
    emotional: ["sad","stress","anxiety","depressed","angry","cry","overthinking","hurt","lonely"],
    study: ["explain","notes","chapter","exam","study","homework","practice","learn"],
    coding: ["error","bug","code","runtime","compile","exception","logic"],
    health: ["cold","fever","headache","sick","pain","weak","fatigue"],
    career: ["resume","internship","job","placement","salary","role","company","manager"],
    relationship: ["friend","boyfriend","girlfriend","fight","love","argue","trust"],
    productivity: ["lazy","motivation","routine","schedule","time","focus"],
    financial: ["money","budget","salary","spend","emi"],
    daily: ["family","mom","dad","sister","brother","problem","house"],
    general: []
  };

  function classifyMessage(text){
    const msg = text.toLowerCase();
    for(const c in keywordMap)
      if(keywordMap[c].some(w=>msg.includes(w))) return c;
    return "general";
  }

  const category = classifyMessage(message);

  // Generate bot reply (fallback if no API key)
  let reply = `You talked about: ${category}`;
  if (LLM_API_KEY) {
    try {
      const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization": `Bearer ${LLM_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: `You are ConvoAI, helpful and concise. Category: ${category}` },
            { role: "user", content: message }
          ],
          temperature: 0.35,
          max_tokens: 300
        })
      });
      const data = await resp.json();
      reply = data?.choices?.[0]?.message?.content || reply;
    } catch(e){
      console.error(e);
    }
  }

  // Save bot reply
  await Message.create({
    sessionId,
    sender: "bot",
    text: reply
  });

  res.json({ reply, category });
});

/* ----------------------
   Mental Map Endpoint
-----------------------*/
app.post("/mental-map", async (req, res) => {
  const { sessionId, problem } = req.body;
  if (!problem || !sessionId) return res.status(400).json({ error: "Provide sessionId & problem" });

  const fallback = {
    root_cause: problem.slice(0,150),
    factors: ["Emotion", "Environment", "Personal habits"],
    options: ["Try a simple change today", "Seek guidance", "Break into small tasks"],
    recommended_choice: "Start with the simplest action that requires the least energy.",
    action_plan: ["Day 1: Small action 15min","Day 2: Reflect","Day 3: Apply improved version"],
    motivation: "Small progress beats perfection.",
    summary: "A simple, practical plan based on your problem.",
    mindmap_text: `[Problem]\n ↳ Root Cause\n ↳ Factors\n ↳ Options\n ↳ Action Plan\n ↳ Summary`
  };

  let mentalMap = fallback;

  if (LLM_API_KEY) {
    try {
      const systemPrompt = `You are MentalMapAI. Return ONLY JSON with keys: root_cause, factors[], options[], recommended_choice, action_plan[], motivation, summary, mindmap_text.`;
      const userPrompt = `Problem:\n${problem}\nReturn JSON only.`;
      const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization": `Bearer ${LLM_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.15,
          max_tokens: 700
        })
      });
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content || "";
      const cleaned = text.replace(/^```json/i,"").replace(/```$/,"").trim();
      mentalMap = JSON.parse(cleaned);
    } catch(err){
      console.error(err);
    }
  }

  // Save to DB
  const savedMap = await MentalMap.create({ sessionId, problem, ...mentalMap });
  res.json({ mental_map: savedMap });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} (bound to 0.0.0.0)`);
  try { console.log('Address info:', server.address()); } catch(e){ console.error('Address info failed', e); }
});

server.on('error', (err) => console.error('LISTEN_ERROR', err));

process.on('uncaughtException', (err) => console.error('UNCAUGHT_EXCEPTION', err));
process.on('unhandledRejection', (reason) => console.error('UNHANDLED_REJECTION', reason));
