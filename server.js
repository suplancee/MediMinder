import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();
const app = express();

// Enable CORS for all origins (web + mobile)
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/chat", async (req, res) => {
  try {
    const { messages = [], contextRole = "self" } = req.body;

    // System prompt depending on user type
    const systemHeader =
      contextRole === "caregiver"
        ? "You are an assistant helping a caregiver manage a patient's medications."
        : "You are an assistant helping a person manage their own medications.";

    // Combine system prompt + conversation
    const prompt = [
      systemHeader,
      "",
      ...messages.map(
        (m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`
      ),
    ].join("\n");

    // Call the AI model
    const resp = await model.generateContent(prompt);
    const text = resp.response.text();

    res.json({ reply: text });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Gemini request failed" });
  }
});

// Start server on port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Gemini proxy running on http://localhost:${PORT}`)
);
