# Airtribe RAG Bot

End-to-end pipeline: crawl a site, clean text, chunk it, embed chunks, search, and answer questions through a small REST API.

## What’s here
- Crawling: internal links only, depth and page caps, skips auth/cart/login pages.
- Extraction: strips scripts/headers/footers/cookie banners, keeps visible text.
- Chunking: word-based chunks with overlap and IDs.
- Embeddings: OpenAI `text-embedding-3-small`; TF-IDF fallback for offline testing.
- Vector store: in-memory L2 index (no native deps).
- API: `/crawl` to ingest, `/ask` to retrieve + answer with sources.

## Prerequisites
- Node.js 18+
- `.env` with `OPENAI_API_KEY`

## Install & run
```
npm install
npm start
```
Server listens on port 3000.

## How to use the pipeline
1) Kick off a crawl and index:
```
curl -X POST http://localhost:3000/crawl \
  -H "Content-Type: application/json" \
  -d '{"baseUrl":"https://airtribe.live","maxPages":5,"maxDepth":1,"chunkSize":200,"overlap":40}'
```
Response includes counts for pages, chunks, and embeddings.

2) Ask a question (after the crawl finishes):
```
curl -X POST http://localhost:3000/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"What is Airtribe about?","k":3}'
```
You’ll get an answer plus source URLs and the raw hits.

## Test scripts (quick checks)
- `node src/crawler/test.js` — list crawled URLs.
- `node src/extractor/test.js` — view cleaned text samples.
- `node src/chunker/test.js` — chunk counts per page.
- `node src/vector/test.js` — TF-IDF embedding + search (no API keys needed).
- `node src/vector/testReal.js` — OpenAI embeddings + search (needs quota).

## Example Q&A (after running /crawl)
- Q: "What is Airtribe about?"
- A: Expect a short bullet answer citing landing/overview pages; sources list the URLs returned by the crawler.

## Limitations & future improvements
- Depends on OpenAI quota; 429 errors mean you need credit or a different embedding model.
- In-memory index is volatile; swap in Pinecone/Chroma/Qdrant for persistence.
- Basic HTML filtering; could add readability parsing and stronger boilerplate removal.
- No concurrency limits on embedding calls; batching/queueing would help for large sites.
