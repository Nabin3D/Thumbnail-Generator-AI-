import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { SearchSource } from "../types";

// We need to create a new instance every time to ensure we pick up the latest API Key 
// if the user has just selected one via window.aistudio.
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const checkApiKey = async (): Promise<boolean> => {
  return true;
};

export const promptSelectApiKey = async () => {
  console.log("Using environment API key.");
};

const handleGeminiError = (error: any, defaultMessage: string) => {
  console.error(defaultMessage, error);
  const errString = error.toString();
  const errMsg = error.message || "";
  
  if (errString.includes("429") || errString.includes("RESOURCE_EXHAUSTED") || 
      errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
    throw new Error("QUOTA_EXCEEDED");
  }
  if (errString.includes("Requested entity was not found") || 
      errMsg.includes("Requested entity was not found")) {
    throw new Error("API_KEY_MISSING");
  }
  throw new Error(defaultMessage);
};

export const generateImagePrompt = async (title: string, description: string, style: string): Promise<{prompt: string, sources: SearchSource[]}> => {
  const ai = getAiClient();
  
  const systemInstruction = `You are an expert YouTube Thumbnail designer. 
  Your goal is to write a highly detailed image generation prompt for a text-to-image AI model.
  The image will be used as the background for a thumbnail.
  It should be eye-catching, have high contrast, and leave some negative space (usually in the center or one side) for text overlay.
  Avoid including specific text in the image prompt itself; focus on the visuals, lighting, mood, and composition.
  
  If the video topic involves recent events, news, or specific factual entities, use the search tool to verify details but describing the visual representation of them.
  
  Input:
  - Video Title
  - Description
  - Desired Style
  
  Output:
  - A single paragraph English prompt describing the image.`;

  const userPrompt = `Title: ${title}\nDescription: ${description}\nStyle: ${style}\n\nGenerate the image prompt now.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        tools: [{googleSearch: {}}],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // Fast response
      }
    });

    const promptText = response.text || "A high quality youtube thumbnail background with vibrant colors.";
    
    // Extract search sources
    const sources: SearchSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    return { prompt: promptText, sources };
  } catch (error) {
    handleGeminiError(error, "Failed to generate image concept.");
    return { prompt: "", sources: [] }; // Unreachable due to throw, but satisfies TS
  }
};

export const generateThumbnailImage = async (imagePrompt: string): Promise<string> => {
  const ai = getAiClient();

  try {
    // Using gemini-2.5-flash-image for free generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: imagePrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error: any) {
    handleGeminiError(error, "Failed to generate thumbnail image.");
    return "";
  }
};

export const editGeneratedImage = async (currentImageBase64: string, editPrompt: string): Promise<string> => {
  const ai = getAiClient();
  
  // Clean base64 string to just data
  const base64Data = currentImageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

  try {
    // Using gemini-2.5-flash-image for editing (Nano banana) as requested
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Data
            }
          },
          { text: editPrompt }
        ],
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No edited image data found");
  } catch (error) {
    handleGeminiError(error, "Failed to edit image.");
    return "";
  }
};
