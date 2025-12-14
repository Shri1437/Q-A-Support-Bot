import { load as cheerioLoad } from "cheerio";


/**
 * Extract clean text from crawled HTML
 * @param {Object} page
 * @param {String} page.url
 * @param {String} page.title
 * @param {String} page.html
 */
export function extractCleanText(page) {
  const { url, title, html } = page;

  const $ = cheerioLoad(html);

  const removeSelectors = [
    "script",
    "style",
    "noscript",
    "header",
    "footer",
    "nav",
    ".navbar",
    ".footer",
    "#navbar",
    "#footer",
    "#cookies",
    ".cookie-banner",
    ".cookie",
    "iframe",
    "svg",
  ];

  removeSelectors.forEach((selector) => $(selector).remove());

  let text = $("body").text();

  text = text
    .replace(/\s+/g, " ")      
    .replace(/\n+/g, "\n")    
    .trim();

  const cleanLines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return {
    url,
    title,
    text: cleanLines.join("\n"),
  };
}
