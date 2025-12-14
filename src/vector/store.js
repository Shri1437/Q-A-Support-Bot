let dim = null;
let vectors = [];
let metadata = [];

function l2Distance(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        const diff = a[i] - b[i];
        sum += diff * diff;
    }
    return sum;
}

export function createIndex(dimension) {
    dim = dimension;
    vectors = [];
    metadata = [];
    console.log("In-memory L2 index created with dimension:", dim);
}

export function addToIndex(embeddedChunks) {
    if (dim == null) {
        throw new Error("Index not initialized. Call createIndex(dim) first.");
    }

    for (const chunk of embeddedChunks) {
        if (!chunk.embedding || chunk.embedding.length !== dim) {
            throw new Error("Embedding dimension mismatch while adding to index.");
        }
        vectors.push(chunk.embedding);
        metadata.push(chunk);
    }

    console.log(`Inserted ${embeddedChunks.length} vectors into in-memory index.`);
}

export function search(queryEmbedding, k = 3) {
    if (dim == null) {
        throw new Error("Index not initialized. Call createIndex(dim) first.");
    }

    if (!vectors.length) {
        throw new Error("Index is empty. Add vectors before searching.");
    }

    const scored = vectors.map((vector, i) => ({
        index: i,
        score: l2Distance(queryEmbedding, vector),
    }));

    scored.sort((a, b) => a.score - b.score);
    const top = scored.slice(0, k);

    return top.map((item) => ({
        chunk: metadata[item.index],
        score: item.score,
    }));
}

export function resetIndex() {
    dim = null;
    vectors = [];
    metadata = [];
    console.log("Index reset.");
}

export function indexReady() {
    return dim !== null && vectors.length > 0;
}
