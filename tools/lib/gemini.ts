import { GoogleGenAI, type GenerateContentResponse } from "@google/genai";

// const MODEL = "gemini-3-pro-image-preview";
const MODEL = "gemini-2.5-flash-image";

export async function generateImage(systemPrompt: string, assetPrompt: string): Promise<Buffer> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }

  const ai = new GoogleGenAI({ apiKey });

  const fullPrompt = `${systemPrompt}\n\n${assetPrompt}`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: fullPrompt }],
      },
    ],
    config: {
      responseModalities: ["image", "text"],
    },
  });

  if (!response.candidates || response.candidates.length === 0) {
    throw new Error("No candidates in response");
  }

  const parts = response.candidates[0].content?.parts;
  if (!parts) {
    throw new Error("No parts in response");
  }

  for (const part of parts) {
    if (part.inlineData?.data) {
      return Buffer.from(part.inlineData.data, "base64");
    }
  }

  throw new Error("No image data in response");
}
