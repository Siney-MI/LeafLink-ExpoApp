import { GoogleGenAI } from '@google/genai';

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!apiKey) {
    throw new Error(`Gemini couldn't cook because the API-Key was not found`);
}

const ai = new GoogleGenAI({ apiKey });

export async function main() {
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'Explain how AI works in a few words',
    });
    console.log(response.text);
}

export async function getWateringInfo(plantName: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Only one number in Days! How often do i have to water a ${plantName}`,
        });
        console.log(response.text);

        return response.text as string;
    } catch (error) {
        throw new Error(`Error while Gemini was cooking: ${error}`);
    }
}
