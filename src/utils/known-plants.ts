import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    query,
    setDoc,
    where,
} from '@react-native-firebase/firestore';
import { rerunGeminiPlantCareInfo } from './gemini-api';

export interface PlantCareInfo {
    water_d: number;
    fert_d: number;
    repot_d: number;
    light_percentage: number;
    room_position: string;
    soil_type: string;
}

const db = getFirestore();

export async function addPlantToKnownPlants(
    species: string,
    water_d: number,
    fert_d: number,
    repot_d: number,
    light_percentage: number,
    room_position: string,
    soil_type: string,
) {
    const docRef = await addDoc(collection(db, 'knownPlants'), {
        species: species,
        days_until_watering: water_d,
        days_until_fertilising: fert_d,
        days_until_repotting: repot_d,
        light_required: light_percentage,
        room_position: room_position,
        soil_type: soil_type,
    });

    console.log(
        `Plant '${species}' was added to knownPlants with id: ${docRef.id} :)`,
    );
}

export async function checkIfPlantAlreadyExists(
    plantName: string,
): Promise<PlantCareInfo | null> {
    // console.log(checkIfPlantAlreadyExists);
    const q = query(
        collection(db, 'knownPlants'),
        where('species', '==', plantName),
    );

    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        console.log(
            `No Plant was found :/ Adding the plant ${plantName} later`,
        );
        // addPlantToKnownPlants()
        return null;
    } else {
        console.log(`${plantName} was found in knownPlants :)`);
        const result = querySnapshot.docs[0].data();

        checkIfKnownPlantsHasAllAttributes(querySnapshot.docs[0].id);

        // const water_d = result.days_until_watering;
        // const fert_d = result.days_until_fertilising;
        // const repot_d = result.days_until_repotting;
        // const light_percentage = result.light_required;

        return {
            water_d: result.days_until_watering,
            fert_d: result.days_until_fertilising,
            repot_d: result.days_until_repotting,
            light_percentage: result.light_required,
            room_position: result.room_position,
            soil_type: result.soil_type,
        };
    }
}

export async function checkIfKnownPlantsHasAllAttributes(knownPlantId: string) {
    // console.log("checkIfKnownPlantsHasAllAttributes")
    const db = getFirestore();
    const knownPlantDocRef = doc(db, 'knownPlants', knownPlantId);
    const userDoc = await getDoc(knownPlantDocRef);
    const userDocData = userDoc.data();

    var missingAttributes: string[] = [];

    if (!userDocData) {
        return;
    }

    if (!userDocData.colloquial_german_name) {
        missingAttributes.push('colloquial_german_name');
    }

    if (!userDocData.common_species_information) {
        missingAttributes.push('common_species_information');
    }

    if (!userDocData.care_level) {
        missingAttributes.push('care_level');
    }

    if (!userDocData.days_until_watering) {
        missingAttributes.push('water_d');
    }

    if (!userDocData.days_until_fertilising) {
        missingAttributes.push('fert_d');
    }

    if (!userDocData.days_until_repotting) {
        missingAttributes.push('repot_d');
    }

    if (!userDocData.light_required) {
        missingAttributes.push('light_percentage');
    }

    if (!userDocData.room_position) {
        missingAttributes.push('room_position');
    }

    if (!userDocData.soil_type) {
        missingAttributes.push('soil_type');
    }

    if (!userDocData.humidity_level) {
        missingAttributes.push('humidity_level');
    }

    if (missingAttributes.length < 1) {
        // console.log(`KnownPlant has all attributes (${userDocData.species})`);
        return;
    }
    // console.log(`Missing Attributes: ${missingAttributes}`)

    const geminiResult = await rerunGeminiPlantCareInfo(
        missingAttributes,
        userDocData.species,
    );

    const geminiResultJson = JSON.parse(geminiResult);

    //console.log("Gemini paritial Json result: " + geminiResultJson);

    try {
        await setDoc(doc(db, 'knownPlants', userDoc.id), geminiResultJson, {
            merge: true,
        });
    } catch (error) {
        console.error(
            'Fehler beim Aktualisieren der Pflanze in Firestore:',
            error,
        );
        throw error;
    }
}
