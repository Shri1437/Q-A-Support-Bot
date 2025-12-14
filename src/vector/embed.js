import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function embedText(text) {
    const response = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: text
    });

    return response.data[0].embedding; 
}

export async function embedChunks(chunks) {
    console.log("Generating real embeddings...");

    const embeddings = [];
    for (let i = 0; i < chunks.length; i++) {
        const emb = await embedText(chunks[i].text);
        embeddings.push({
            ...chunks[i],
            embedding: emb
        });

        console.log(`Embedded chunk ${i + 1}/${chunks.length}`);
    }
    return embeddings;
}
