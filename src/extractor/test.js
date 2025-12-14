import { crawlWebsite } from "../crawler/crawl.js";
import { extractCleanText } from "./extract.js";

async function testExtractor() {
  const baseUrl = "https://airtribe.live";
  const pages = await crawlWebsite(baseUrl, 5, 1);

  console.log("Testing extraction on first 3 pages:\n");

  pages.slice(0, 3).forEach((page) => {
    const extracted = extractCleanText(page);

    console.log("URL:", extracted.url);
    console.log("Title:", extracted.title);
    console.log("Cleaned Text:\n", extracted.text.substring(0, 500));
    console.log("--------------------------------------------------\n");
  });
}

testExtractor();
