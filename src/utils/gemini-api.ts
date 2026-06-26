import { GoogleGenAI } from '@google/genai';

export interface PlantCareInfo {
    colloquial_german_name: string;
    common_species_information: string;
    care_level: number;
    water_d: number;
    fert_d: number;
    repot_d: number;
    light_percentage: number;
    room_position: string;
    soil_type: string;
    humidity_level: string;
}

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!apiKey) {
    throw new Error(`Gemini couldn't cook because the API-Key was not found`);
}

const ai = new GoogleGenAI({ apiKey });

export async function getPlantCareInfo(
    plantName: string,
): Promise<PlantCareInfo> {
    const generatedPlantCareInfo = await generatePlantCareInfo(plantName);

    // console.log('Got generated Result: ' + generatedPlantCareInfo);

    const validateResult = validatePlantCareInfo(generatedPlantCareInfo);

    if (!validateResult) {
        const rerunResult: PlantCareInfo = await getPlantCareInfo(plantName);

        return rerunResult;
    } else {
        const generatedPlantCareInfoJson = JSON.parse(generatedPlantCareInfo);

        const result: PlantCareInfo = {
            colloquial_german_name:
                generatedPlantCareInfoJson.colloquial_german_name,
            common_species_information:
                generatedPlantCareInfoJson.common_species_information,
            care_level: generatedPlantCareInfoJson.care_level,
            water_d: generatedPlantCareInfoJson.water_d,
            fert_d: generatedPlantCareInfoJson.fert_d,
            repot_d: generatedPlantCareInfoJson.repot_d,
            light_percentage: generatedPlantCareInfoJson.light_percentage,
            room_position: generatedPlantCareInfoJson.room_position,
            soil_type: generatedPlantCareInfoJson.soil_type,
            humidity_level: generatedPlantCareInfoJson.humidity_level,
        };

        return result;
    }
}

async function generatePlantCareInfo(plantName: string): Promise<any> {
    const keys: string[] = [
        "'colloquial_german_name' (string)",
        "'common_species_information' (string)",
        "'care_level' 1-5 (number)",
        "'water_d' (number)",
        "'fert_d' (number)",
        "'repot_d' (number)",
        "'light_percentage' (number)",
        "'room_position' (string)",
        "'soil_type' (string)",
        "'humidity_level' (string)",
    ];
    const config = {
        responseMimeType: 'application/json',
    };
    const model = 'gemini-3.1-flash-lite';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: `Nur JSON-Format. Erstelle Pflegehinweise für ${plantName}. Keys: ${keys}. Ändere die keys nicht. String Antworten müssen auf Deutsch sein!`,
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
        // console.log(response.text);

        let responseJson = JSON.parse(response.text);

        // Wenn ein Attribut keine Nummer ist, soll die Funktion einfach nochmal gelaufen werden
        if (
            Number.isNaN(Number(responseJson.water_d)) ||
            Number.isNaN(Number(responseJson.fert_d)) ||
            Number.isNaN(Number(responseJson.repot_d)) ||
            Number.isNaN(Number(responseJson.light_percentage))
        ) {
            responseJson = getPlantCareInfo(plantName);
        }
        // const water_d: number = Number(responseJson.water_d);
        // const fert_d: number = Number(responseJson.fert_d);
        // const repot_d: number = Number(responseJson.repot_d);
        // const light_percentage: number = Number(responseJson.light_percentage);

        // return { water_d, fert_d, repot_d, light_percentage };
        return response.text;
    } catch (error) {
        throw new Error(`Error while Gemini was cooking: ${error}`);
    }
}

function validatePlantCareInfo(responseText: string): boolean {
    // console.log("validatePlantCareInfo")
    // console.log(`Validate PlantCare Info: ${responseText}`)
    const responseJson = JSON.parse(responseText);

    let rerunProps: string[] = [];

    // Check ob einer der Props nicht den richtigen Datentyp hat

    if (
        responseJson.colloquial_german_name &&
        !Number.isNaN(Number(responseJson.colloquial_german_name))
    ) {
        rerunProps.push('colloquial_german_name');
    }

    if (
        responseJson.common_species_information &&
        !Number.isNaN(Number(responseJson.common_species_information))
    ) {
        rerunProps.push('common_species_information');
    }

    if (
        responseJson.care_level &&
        Number.isNaN(
            Number(responseJson.care_level) &&
                responseJson.care_level >= 1 &&
                responseJson.care_level <= 5,
        ) // Zahl soll zwischen 1-5 sein
    ) {
        rerunProps.push('care_level');
    }

    if (responseJson.water_d && Number.isNaN(Number(responseJson.water_d))) {
        rerunProps.push('water_d');
    }

    if (responseJson.fert_d && Number.isNaN(Number(responseJson.fert_d))) {
        rerunProps.push('fert_d');
    }

    if (responseJson.repot_d && Number.isNaN(Number(responseJson.repot_d))) {
        rerunProps.push('repot_d');
    }

    if (
        responseJson.light_percentage &&
        Number.isNaN(Number(responseJson.light_percentage))
    ) {
        rerunProps.push('light_percentage');
    }

    if (
        responseJson.room_position &&
        !Number.isNaN(Number(responseJson.room_position))
    ) {
        rerunProps.push('room_position');
    }

    if (
        responseJson.soil_type &&
        !Number.isNaN(Number(responseJson.soil_type))
    ) {
        rerunProps.push('soil_type');
    }

    if (
        responseJson.humidity_level &&
        !Number.isNaN(Number(responseJson.humidity_level))
    ) {
        rerunProps.push('humidity_level');
    }

    // Wenn mindestens ein Prop nicht den richtigen Datentyp hat, muss die Anfrage wiederholt werden
    // console.log(`Validate: ${rerunProps.length <= 1}`);
    // console.log(`${responseJson.species} RerunProps: ${rerunProps}`)
    if (rerunProps.length >= 1) {
        rerunGeminiPlantCareInfo(rerunProps, responseJson.species);
    }
    return rerunProps.length <= 1;
}

export async function rerunGeminiPlantCareInfo(
    missingAttributes: string[],
    species: string,
): Promise<string> {
    // console.log("rerunGeminiPlantCareInfo")
    // console.log(`MissingAttributes ${missingAttributes}`)

    const propertiesSchema: Record<string, any> = {};
    missingAttributes.forEach((attr) => {
        propertiesSchema[attr] = {
            type:
                attr === 'room_position' ||
                attr === 'soil_type' ||
                attr === 'colloquial_german_name' ||
                attr === 'common_species_information' ||
                attr === 'humidity_level'
                    ? 'STRING'
                    : 'NUMBER',
            description: `Kurze Pflegehinweise für diese Attribute: ${attr}. Ändere die keys nicht. String Antworten auf Deutsch!`,
        };
    });

    const config = {
        responseMimeType: 'application/json',
        responseSchema: {
            type: 'OBJECT',
            properties: propertiesSchema,
            required: missingAttributes,
        },
    };
    const model = 'gemini-3.1-flash-lite';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: `Nur JSON-Format. Erstelle Pflegehinweise für ${species}. Ändere die keys nicht. String Antworten müssen auf Deutsch sein.`,
                },
            ],
        },
    ];

    const response = await ai.models.generateContent({
        model,
        config,
        contents,
    });
    if (!response.text) {
        throw new Error(`Gemini overcooked: no text in the response :/`);
    }

    // console.log(`Rerun Gemini response: ${response.text}`);

    validatePlantCareInfo(response.text);

    return response.text;
}

///////////////
/// Disease ///
///////////////

export interface DiseaseInfo {
    colloquial_german_name: string;
    common_disease_information: string;
    symptoms: string;
    cause: string;
    organic_treatment: string;
    chemical_treatment: string;
    prevention: string;
    spread_risk: number;
}

export async function generateDiseaseInfo(
    diseaseName: string,
): Promise<DiseaseInfo> {
    const keys: string[] = [
        "'colloquial_german_name' (string)",
        "'common_species_information' (string)",
        "'symptoms' (string)",
        "'cause' (string)",
        "'organic_treatment' (string)",
        "'chemical_treatment' (string)",
        "'prevention' (string)",
        "'spread_risk' 1-5 (number)",
    ];
    const config = {
        responseMimeType: 'application/json',
    };
    const model = 'gemini-3.1-flash-lite';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: `Nur JSON-Format. Erstelle Pflanzen-Krankheits-Hinweise für ${diseaseName}. 
                    Keys: ${keys}. 
                    Ändere die keys nicht. 
                    String Antworten müssen auf Deutsch sein!`,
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
        // console.log(response.text);

        let diseaseInfo: DiseaseInfo = JSON.parse(response.text) as DiseaseInfo;
        console.log(`DiseaseInfo: ${diseaseInfo}`);
        return diseaseInfo;
    } catch (error) {
        throw new Error(`Error while Gemini was cooking: ${error}`);
    }
}
