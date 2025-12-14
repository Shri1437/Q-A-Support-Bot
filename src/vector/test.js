import { crawlWebsite } from "../crawler/crawl.js";
import { extractCleanText } from "../extractor/extract.js";
import { chunkPageContent } from "../chunker/chunk.js";
import { buildVocabulary, getSimpleEmbedding } from "../embeddings/simpleEmbed.js";
import { addVectors, searchVectors, resetVectorStore } from "./faiss.js";

async function testVectorSearch() {
  console.log("Starting vector search test (using simple embeddings)...\n");

  // Reset vector store for clean test
  resetVectorStore();

  const baseUrl = "https://airtribe.live";
  console.log("Crawling website...");
  const pages = await crawlWebsite(baseUrl, 5, 1);
  console.log(`Crawled ${pages.length} pages\n`);

  let allChunks = [];
  for (const page of pages) {
    const extracted = extractCleanText(page);
    const chunks = chunkPageContent(extracted, 200, 40);
    allChunks.push(...chunks);
  }

  console.log("Total chunks:", allChunks.length, "\n");

  // Build vocabulary from all chunks
  console.log("Building vocabulary...");
  const allTexts = allChunks.map(c => c.text);
  buildVocabulary(allTexts);

  // Generate embeddings for all chunks
  console.log("Generating embeddings...");
  const embeddings = [];
  const metadata = [];
  const ids = [];

  for (let i = 0; i < allChunks.length; i++) {
    const chunk = allChunks[i];
    const embedding = getSimpleEmbedding(chunk.text);

    embeddings.push(embedding);
    metadata.push({
      url: chunk.url,
      title: chunk.title,
      chunkIndex: chunk.chunkIndex,
      text: chunk.text
    });
    ids.push(chunk.id);
  }

  addVectors(embeddings, metadata, ids);
  console.log("All chunks embedded and stored!\n");

  const query = "What is Airtribe about?";
  console.log("Searching for:", query);
  const queryEmbedding = getSimpleEmbedding(query);

  const results = searchVectors(queryEmbedding, 3);

  console.log("\n=== Top 3 Relevant Results ===\n");

  results.metadatas[0].forEach((metadata, i) => {
    console.log(`Result ${i + 1}:`);
    console.log("URL:", metadata.url);
    console.log("Title:", metadata.title);
    console.log("Text:", metadata.text.substring(0, 200), "...");
    console.log("Similarity Score:", (1 - results.distances[0][i]).toFixed(4));
    console.log("--------------------------------------\n");
  });
}

testVectorSearch().catch(console.error);
