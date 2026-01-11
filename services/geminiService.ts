
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeEliteLevel = async (text: string, imageBase64?: string): Promise<AnalysisResult> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';

  const prompt = `
    Role: Patrick Bateman (American Psycho). 
    Background: You are the elite version. Disciplined, cold, perfectionist. You hate mediocrity.
    Task: Analyze the user's life description or visual order. 
    Focus: Professional discipline, visual hierarchy, grooming, and "facial management".
    Tone: Cold, professional, sharp, first-person. Use short sentences. Avoid "I think". 
    Language: English only.

    Return JSON matching the schema.
  `;

  const contents: any[] = [{ text: `User input: ${text}` }];
  if (imageBase64) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.split(',')[1] || imageBase64
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: "Elite score 0-100" },
          critique: { type: Type.STRING, description: "Aesthetic critique under 100 words." },
          prescription: { type: Type.STRING, description: "Bateman-style advice for skincare, efficiency, or brands." }
        },
        required: ["score", "critique", "prescription"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateBatemanBackground = async (): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: "Generate a background image for this report. Style: American Psycho cinematic look. Minimalist, high contrast, 1980s Wall Street luxury, cold office lighting, sharp shadows. Color Palette: Charcoal, Silver, Bone White. Do not include faces. Just objects like a business card, a sharp suit sleeve, or a chrome desk."
        }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate background image.");
};
