import axios from "axios";
import { load as cheerioLoad } from "cheerio";
import { URL } from "url";

/**
 * Crawl a website (internal links only)
 * @param {string} baseUrl - Starting URL
 * @param {number} maxPages - Limit total pages
 * @param {number} maxDepth - Limit depth
 */
export async function crawlWebsite(baseUrl, maxPages = 20, maxDepth = 2) {
    const visited = new Set();
    const pages = [];

    async function crawl(url, depth) {
        if (visited.has(url)) return;
        if (visited.size >= maxPages) return;
        if (depth > maxDepth) return;

        visited.add(url);

        try {
            const res = await axios.get(url, { timeout: 10000 });
            const html = res.data;
            const $ = cheerioLoad(html);

            const skipPatterns = ["login", "signup", "cart", "checkout", "auth"];
            if (skipPatterns.some((key) => url.toLowerCase().includes(key))) return;

            const title = $("title").text().trim() || "No title";

            pages.push({
                url,
                title,
                html,
            });

            const base = new URL(baseUrl);
            const links = [];

            $("a").each((_, el) => {
                const href = $(el).attr("href");
                if (!href) return;

                try {
                    const absolute = new URL(href, baseUrl).href;

                    if (absolute.startsWith(base.origin)) {
                        links.push(absolute);
                    }
                } catch (e) { }
            });

            for (const link of links) {
                await crawl(link, depth + 1);
            }
        }
        catch (err) {
            console.error("Failed to crawl:", url);
        }
    }

    await crawl(baseUrl, 0);

    return pages;
}
