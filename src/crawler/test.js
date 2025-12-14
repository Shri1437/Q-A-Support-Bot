import { crawlWebsite } from "./crawl.js";

async function test() {
  const baseUrl = "https://airtribe.live";
  const pages = await crawlWebsite(baseUrl, 10, 2);

  console.log("Crawled URLs:");
  pages.forEach((p) => console.log("-", p.url));
}

test();
