import { getEmbedding } from "../embeddings/embed.js";
import { addVectors } from "./faiss.js";

export async function embedChunksAndStore(chunks) {
  const embeddings = [];
  const metadata = [];
  const ids = [];

  console.log(`Processing ${chunks.length} chunks...`);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedding = await getEmbedding(chunk.text);

    embeddings.push(embedding);
    metadata.push({
      url: chunk.url,
      title: chunk.title,
      chunkIndex: chunk.chunkIndex,
      text: chunk.text
    });
    ids.push(chunk.id);

    if ((i + 1) % 5 === 0) {
      console.log(`Processed ${i + 1}/${chunks.length} chunks`);
    }
  }

  addVectors(embeddings, metadata, ids);

  console.log("All chunks embedded and stored!\n");

  return { metadata };
}
