// Set up
import express from "express";
import dotenv from "dotenv";
import { runCrawlAndIndex, generateAnswer } from "./src/rag.js";
dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("RAG Bot Setup Complete!");
});

app.post("/crawl", async (req, res) => {
  const { baseUrl, maxPages, maxDepth, chunkSize, overlap } = req.body || {};

  if (!baseUrl) {
    return res.status(400).json({ error: "baseUrl is required" });
  }

  try {
    const stats = await runCrawlAndIndex(baseUrl, {
      maxPages,
      maxDepth,
      chunkSize,
      overlap,
    });

    res.json({ message: "Crawl + index completed", stats });
  } catch (err) {
    console.error("/crawl failed", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/ask", async (req, res) => {
  const { question, k } = req.body || {};

  if (!question) {
    return res.status(400).json({ error: "question is required" });
  }

  try {
    const result = await generateAnswer(question, k || 3);
    res.json({ answer: result.answer, sources: result.sources, hits: result.hits });
  } catch (err) {
    console.error("/ask failed", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
