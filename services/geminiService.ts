import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import { AspectRatio, ProjectAnalysisResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

export const generateImages = async (prompt: string, numImages: number, aspectRatio: AspectRatio) => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: numImages,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
        },
    });
    return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
};

export const enhancePrompt = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: `You are a prompt engineering expert for a generative AI image model. 
            Analyze the user's prompt and enhance it into a highly detailed, vivid, and descriptive prompt. 
            Focus on adding details about composition, lighting, artistic style, mood, and specific visual elements. 
            Return ONLY the enhanced prompt, without any conversational text or explanations.`,
            thinkingConfig: { thinkingBudget: 0 }
        },
    });
    return response.text.trim();
};

export const analyzeImage = async (imageFile: File): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                imagePart,
                { text: "Describe this image in vivid detail. What is the subject, setting, style, lighting, and composition? Generate a descriptive prompt that could be used to create a similar image." }
            ]
        },
    });
    return response.text;
};

export const editImage = async (imageFile: File, prompt: string): Promise<string | null> => {
    const imagePart = await fileToGenerativePart(imageFile);

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [
                imagePart,
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    return null;
};

const projectAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        analysis: {
            type: Type.STRING,
            description: "A brief, evocative analysis of the artwork's core theme, style, and mood."
        },
        monetization: {
            type: Type.ARRAY,
            description: "A list of potential monetization strategies for this artwork.",
            items: {
                type: Type.OBJECT,
                properties: {
                    idea: { type: Type.STRING, description: "A short, catchy name for the monetization idea (e.g., 'T-Shirt Designs', 'Book Cover Art')." },
                    description: { type: Type.STRING, description: "A one or two sentence description of the monetization strategy." }
                },
                required: ['idea', 'description'],
            }
        },
        continuations: {
            type: Type.ARRAY,
            description: "A list of creative ways to continue or expand upon this artwork or idea.",
            items: {
                type: Type.OBJECT,
                properties: {
                    idea: { type: Type.STRING, description: "A short, catchy name for the continuation idea (e.g., 'Character Series', 'World-Building')." },
                    description: { type: Type.STRING, description: "A one or two sentence description of how to expand on the idea." }
                },
                required: ['idea', 'description'],
            }
        },
        prompts: {
            type: Type.ARRAY,
            description: "A list of 3 new, creative and detailed prompts that build upon the original concept.",
            items: { type: Type.STRING }
        }
    },
    required: ['analysis', 'monetization', 'continuations', 'prompts'],
};

export const analyzeProject = async (imageFile: File): Promise<ProjectAnalysisResult> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                imagePart,
                { text: "Analyze this artwork and provide a strategic project plan." }
            ]
        },
        config: {
            systemInstruction: `You are a world-class creative director and business strategist for an art studio. Your task is to analyze a piece of artwork and provide a detailed "Project Fruitioner" plan. For the given image, generate a structured JSON response that outlines its potential. Be creative, insightful, and practical in your suggestions.`,
            responseMimeType: "application/json",
            responseSchema: projectAnalysisSchema,
        },
    });

    return JSON.parse(response.text);
};

export const getPromptSuggestions = async (prompt: string): Promise<string[]> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: `You are a prompt suggestion assistant for a generative AI image model. 
            Based on the user's current prompt, provide 3-5 concise, relevant keywords or short phrases that would enhance their prompt.
            Suggestions can include artistic styles, lighting techniques, composition ideas, or detail enhancements.
            Return the suggestions as a JSON array of strings. For example: ["cinematic lighting", "hyperdetailed", "artstation"].
            Only return the JSON array.`,
            thinkingConfig: { thinkingBudget: 0 },
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
    });
    
    try {
        const jsonText = response.text.trim();
        const suggestions = JSON.parse(jsonText);
        // Basic validation to ensure we have an array of strings
        if (Array.isArray(suggestions) && suggestions.every(s => typeof s === 'string')) {
            return suggestions;
        }
        return [];
    } catch (e) {
        console.error("Failed to parse suggestions:", e);
        return [];
    }
};