import { crawlWebsite } from "../crawler/crawl.js";
import { extractCleanText } from "../extractor/extract.js";
import { chunkPageContent } from "./chunk.js";

async function testChunker() {
  const baseUrl = "https://airtribe.live";
  const pages = await crawlWebsite(baseUrl, 5, 1);

  console.log("\nChunking Test:\n");

  pages.slice(0, 3).forEach((page) => {
    const extracted = extractCleanText(page);
    const chunks = chunkPageContent(extracted, 200, 40);

    console.log("URL:", page.url);
    console.log("Title:", page.title);
    console.log("Chunks generated:", chunks.length);
    console.log("-----------------------------------\n");
  });
}

testChunker();
