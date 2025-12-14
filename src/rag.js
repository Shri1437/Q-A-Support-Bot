import OpenAI from "openai";
import dotenv from "dotenv";
import { crawlWebsite } from "./crawler/crawl.js";
import { extractCleanText } from "./extractor/extract.js";
import { chunkPageContent } from "./chunker/chunk.js";
import { embedChunks, embedText } from "./vector/embed.js";
import { createIndex, addToIndex, resetIndex, indexReady, search } from "./vector/store.js";

dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Crawl, extract, chunk, embed, and index content from a base URL.
 */
export async function runCrawlAndIndex(baseUrl, options = {}) {
  const { maxPages = 10, maxDepth = 2, chunkSize = 200, overlap = 40 } = options;

  const pages = await crawlWebsite(baseUrl, maxPages, maxDepth);

  const allChunks = [];
  for (const page of pages) {
    const extracted = extractCleanText(page);
    const chunks = chunkPageContent(extracted, chunkSize, overlap);
    allChunks.push(...chunks);
  }

  if (!allChunks.length) {
    throw new Error("No chunks produced. Check crawl scope or content extraction.");
  }

  const embedded = await embedChunks(allChunks);

  resetIndex();
  createIndex(embedded[0].embedding.length);
  addToIndex(embedded);

  return {
    pages: pages.length,
    chunks: allChunks.length,
    embedded: embedded.length,
  };
}

/**
 * Retrieve top-k chunks for a question.
 */
export async function retrieveChunks(question, k = 3) {
  if (!indexReady()) {
    throw new Error("Index is empty. Run /crawl first.");
  }

  const queryEmbedding = await embedText(question);
  return search(queryEmbedding, k);
}

/**
 * Generate an answer from retrieved context.
 */
export async function generateAnswer(question, k = 3) {
  const hits = await retrieveChunks(question, k);

  const contextBlock = hits
    .map(
      (hit, idx) =>
        `Chunk ${idx + 1} (score ${hit.score.toFixed(4)}, url: ${hit.chunk.url}):\n${hit.chunk.text}`
    )
    .join("\n\n");

  const prompt = [
    {
      role: "system",
      content:
        "You are a concise assistant. Answer ONLY using the provided context. If the context is insufficient, say you don't know. Include 2-4 bullet points and list source URLs at the end.",
    },
    {
      role: "user",
      content: `Context:\n${contextBlock}\n\nQuestion: ${question}\nAnswer:`,
    },
  ];

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.3,
    messages: prompt,
  });

  const answer = completion.choices[0].message.content.trim();
  const sources = Array.from(new Set(hits.map((hit) => hit.chunk.url))).slice(0, 5);

  return { answer, sources, hits };
}
