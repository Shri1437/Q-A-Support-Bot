import { v4 as uuidv4 } from "uuid";

export function chunkPageContent(page, chunkSize = 200, overlap = 40) {
  const { url, title, text } = page;

  const words = text.split(" ");
  const chunks = [];

  let start = 0;
  let chunkIndex = 1;

  while (start < words.length) {
    const end = start + chunkSize;
    const chunkWords = words.slice(start, end);

    chunks.push({
      id: uuidv4(),
      url,
      title,
      chunkIndex,
      text: chunkWords.join(" ")
    });

    start += chunkSize - overlap;
    chunkIndex++;
  }

  return chunks;
}
