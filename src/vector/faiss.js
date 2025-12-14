let vectorStore = {
  embeddings: [],
  metadata: [],
  ids: []
};

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function initializeVectorStore() {
  vectorStore = {
    embeddings: [],
    metadata: [],
    ids: []
  };
}

export function addVectors(embeddings, metadata, ids) {
  vectorStore.embeddings.push(...embeddings);
  vectorStore.metadata.push(...metadata);
  vectorStore.ids.push(...ids);
}

export function searchVectors(queryEmbedding, k = 5) {
  const similarities = vectorStore.embeddings.map((embedding, index) => ({
    index,
    similarity: cosineSimilarity(queryEmbedding, embedding),
    distance: 1 - cosineSimilarity(queryEmbedding, embedding)
  }));

  similarities.sort((a, b) => b.similarity - a.similarity);

  const topResults = similarities.slice(0, k);

  return {
    ids: [topResults.map(r => vectorStore.ids[r.index])],
    distances: [topResults.map(r => r.distance)],
    metadatas: [topResults.map(r => vectorStore.metadata[r.index])]
  };
}

export function resetVectorStore() {
  initializeVectorStore();
}
