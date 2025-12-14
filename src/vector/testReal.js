import { embedChunks, embedText } from "./embed.js";
import { createIndex, addToIndex, search } from "./store.js";
import { crawlWebsite } from "../crawler/crawl.js";
import { extractCleanText } from "../extractor/extract.js";
import { chunkPageContent } from "../chunker/chunk.js";

async function test() {
    console.log("Crawling site for real embeddings test...\n");

    const baseUrl = "https://airtribe.live";
    const pages = await crawlWebsite(baseUrl, 5, 1);

    if (!pages.length) {
        console.log("No pages crawled; aborting test.");
        return;
    }

    const allChunks = [];
    for (const page of pages) {
        const extracted = extractCleanText(page);
        const chunks = chunkPageContent(extracted, 200, 40);
        allChunks.push(...chunks);
    }

    console.log(`Total chunks to embed: ${allChunks.length}\n`);

    const embedded = await embedChunks(allChunks);

    createIndex(embedded[0].embedding.length);
    addToIndex(embedded);

    const query = "What is Airtribe about?";
    console.log("Searching for:", query);

    const queryEmb = await embedText(query);
    const results = search(queryEmb, 3);

    console.log("\n=== RESULTS ===");
    results.forEach((r, i) => {
        console.log(`Result ${i + 1}`);
        console.log("Score:", r.score);
        console.log("URL:", r.chunk.url);
        console.log("Text:", r.chunk.text.substring(0, 200));
        console.log("--------------------------------");
    });
}

test().catch((err) => {
    console.error("Test failed:", err.message);
});
