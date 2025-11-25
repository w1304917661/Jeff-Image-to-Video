import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from "../types";

// Helper to ensure we have a valid key for paid features
export const ensureApiKey = async (): Promise<void> => {
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }
};

const getClient = () => {
  // Always create a new client to pick up the potentially selected key
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- Text to Image ---
export const generateImage = async (
  prompt: string, 
  aspectRatio: AspectRatio, 
  usePro: boolean = false
): Promise<string> => {
  // Only force key selection for Pro model which strictly requires it in some contexts,
  // but standard flash model works fine with env key usually.
  if (usePro) {
    await ensureApiKey(); 
  }
  
  const ai = getClient();
  const model = usePro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
  
  const config: any = {
    imageConfig: {
      aspectRatio: aspectRatio,
    }
  };

  // imageSize is only supported on Pro Image
  if (usePro) {
    config.imageConfig.imageSize = "1K";
  }
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }],
    },
    config
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated.");
};

// --- Image to Image (Editing / Mixing) ---
export const editImage = async (base64Images: string[], prompt: string): Promise<string> => {
  const ai = getClient();
  
  // Construct parts: multiple images + text prompt
  const parts: any[] = base64Images.map(img => ({
    inlineData: {
      data: img,
      mimeType: 'image/png' // Assuming PNG for simplicity
    }
  }));

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: parts
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image generated. The model might have returned text instead.");
};

// --- Image to Video (Veo) ---
export const generateVideo = async (
  base64Image: string, 
  prompt: string, 
  onStatusUpdate: (status: string) => void
): Promise<string> => {
  await ensureApiKey(); // Veo requires paid key
  const ai = getClient();

  onStatusUpdate("Initializing Veo model...");
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || "Animate this image cinematically",
    image: {
      imageBytes: base64Image,
      mimeType: 'image/png'
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9' // Veo fast supports restricted ratios, sticking to 16:9 safe default
    }
  });

  onStatusUpdate("Generating video... This may take a minute.");

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    onStatusUpdate("Polling generation status...");
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(`Video generation failed: ${operation.error.message}`);
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("No video URI returned.");

  // Fetch the actual video bytes using the key
  onStatusUpdate("Downloading video...");
  const fetchUrl = `${videoUri}&key=${process.env.API_KEY}`;
  const vidResponse = await fetch(fetchUrl);
  const blob = await vidResponse.blob();
  return URL.createObjectURL(blob);
};

// --- Text to Speech ---
export const generateSpeech = async (text: string, voice: string = 'Kore'): Promise<ArrayBuffer> => {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");

  // Decode base64 to ArrayBuffer
  const binaryString = atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};