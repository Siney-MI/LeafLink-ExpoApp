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

export async function getPlantCareInfo(plantName: string): Promise<{
    water_d: number;
    fert_d: number;
    repot_d: number;
    light_percentage: number;
}> {
    const config = {
        responseMimeType: 'application/json',
    };
    const model = 'gemini-3.1-flash-lite';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: `JSON only. No strings. Provide care for ${plantName}. Keys: "water_d", "fert_d", "repot_d", "light_percentage".`,
                },
            ],
        },
    ];

    try {
        const response = await ai.models.generateContent({
            model,
            config,
            contents,
        });
        if (!response.text) {
            throw new Error(`Gemini overcooked: no text in the response :/`);
        }
        console.log(response.text);

        var responseJson = JSON.parse(response.text);

        // Wenn ein Attribut keine Nummer ist, soll die Funktion einfach nochmal gelaufen werden
        if (
            Number.isNaN(Number(responseJson.water_d)) ||
            Number.isNaN(Number(responseJson.fert_d)) ||
            Number.isNaN(Number(responseJson.repot_d)) ||
            Number.isNaN(Number(responseJson.light_percentage))
        ) {
            responseJson = getPlantCareInfo(plantName);
        }
        const water_d: number = Number(responseJson.water_d);
        const fert_d: number = Number(responseJson.fert_d);
        const repot_d: number = Number(responseJson.repot_d);
        const light_percentage: number = Number(responseJson.light_percentage);

        return { water_d, fert_d, repot_d, light_percentage };
    } catch (error) {
        throw new Error(`Error while Gemini was cooking: ${error}`);
    }
}
