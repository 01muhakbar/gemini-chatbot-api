import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the root directory (for index.html, style.css, script.js)
app.use(express.static("."));

// Initialize Google Generative AI
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// API route for chat
app.post("/api/chat", async (req, res) => {
  try {
    // Ubah cara Anda mengambil pesan dari req.body
    const { messages } = req.body;

    // Tambahkan validasi untuk format baru
    if (
      !messages ||
      !Array.isArray(messages) ||
      messages.length === 0 ||
      !messages[0].content
    ) {
      return res.status(400).json({
        error:
          "Invalid request format. Expected { messages: [{ content: '...' }] }",
      });
    }

    // Ambil konten pesan dari struktur baru
    const message = messages[0].content;

    // Hasilkan konten berdasarkan pesan pengguna
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
    });

    const text = result.text;

    res.json({ result: text });
  } catch (error) {
    console.error("Error processing chat:", error);
    // Mengirim pesan error yang lebih informatif ke client
    res.status(500).json({
      error: "Failed to get response from AI. See server logs for details.",
    });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
