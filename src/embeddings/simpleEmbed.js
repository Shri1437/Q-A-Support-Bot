/**
 * Simple TF-IDF based embedding (no API required)
 * This is a basic implementation for testing without OpenAI
 */

// Build vocabulary from all texts
let vocabulary = new Map();
let idf = new Map();
let corpusSize = 0;

/**
 * Tokenize text into words
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
}

/**
 * Build vocabulary and IDF from corpus
 */
export function buildVocabulary(texts) {
  vocabulary.clear();
  idf.clear();
  corpusSize = texts.length;

  // Count document frequency for each word
  const docFrequency = new Map();

  texts.forEach(text => {
    const words = new Set(tokenize(text));
    words.forEach(word => {
      docFrequency.set(word, (docFrequency.get(word) || 0) + 1);
    });
  });

  // Build vocabulary and calculate IDF
  let idx = 0;
  docFrequency.forEach((freq, word) => {
    vocabulary.set(word, idx++);
    idf.set(word, Math.log(corpusSize / freq));
  });

  console.log(`Vocabulary size: ${vocabulary.size} words`);
}

/**
 * Generate embedding vector from text
 */
export function getSimpleEmbedding(text) {
  const words = tokenize(text);
  const vector = new Array(vocabulary.size).fill(0);

  // Calculate term frequency
  const tf = new Map();
  words.forEach(word => {
    tf.set(word, (tf.get(word) || 0) + 1);
  });

  // Create TF-IDF vector
  tf.forEach((count, word) => {
    const idx = vocabulary.get(word);
    if (idx !== undefined) {
      const termFreq = count / words.length;
      const idfValue = idf.get(word) || 0;
      vector[idx] = termFreq * idfValue;
    }
  });

  // Normalize vector
  const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (norm > 0) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}
