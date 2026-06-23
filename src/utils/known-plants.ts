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
import { PlantCareInfo, rerunGeminiPlantCareInfo } from './gemini-api';
import { KnownPlant } from '../database/types/KnownPlants';

const db = getFirestore();

export async function getKnownPlantBySpecies(
    species: string,
): Promise<KnownPlant | null> {
    if (!species) throw new Error('species ist undefined');

    const q = query(
        collection(db, 'knownPlants'),
        where('species', '==', species), // __name__ = documentnt id
    );

    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        return null;
    }

    const knownPlantDoc = querySnapshot.docs[0];
    return {
        id: knownPlantDoc.id,
        ...knownPlantDoc.data(),
    } as KnownPlant;
}

export async function addPlantToKnownPlants(
    colloquial_german_name: string,
    common_species_information: string,
    care_level: number,
    species: string,
    water_d: number,
    fert_d: number,
    repot_d: number,
    light_percentage: number,
    room_position: string,
    soil_type: string,
    humidity_level: string,
) {
    const docRef = await addDoc(collection(db, 'knownPlants'), {
        colloquial_german_name: colloquial_german_name,
        common_species_information: common_species_information,
        care_level: care_level,
        species: species,
        days_until_watering: water_d,
        days_until_fertilising: fert_d,
        days_until_repotting: repot_d,
        light_required: light_percentage,
        room_position: room_position,
        soil_type: soil_type,
        humidity_level: humidity_level,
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
            colloquial_german_name: result.colloquial_german_name,
            common_species_information: result.common_species_information,
            care_level: result.care_level,
            water_d: result.days_until_watering,
            fert_d: result.days_until_fertilising,
            repot_d: result.days_until_repotting,
            light_percentage: result.light_required,
            room_position: result.room_position,
            soil_type: result.soil_type,
            humidity_level: result.humidity_level,
        };
    }
}

export async function checkIfKnownPlantsHasAllAttributes(knownPlantId: string) {
    // console.log("checkIfKnownPlantsHasAllAttributes")
    const db = getFirestore();
    const knownPlantDocRef = doc(db, 'knownPlants', knownPlantId);
    const userDoc = await getDoc(knownPlantDocRef);
    const userDocData = userDoc.data();

    let missingAttributes: string[] = [];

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

<<<<<<< HEAD
=======
    if (!userDocData.humidity_level) {
        missingAttributes.push('humidity_level');
    }

    if (missingAttributes.length < 1) {
        // console.log(`KnownPlant has all attributes (${userDocData.species})`);
        return;
    }
    // console.log(`Missing Attributes: ${missingAttributes}`)

>>>>>>> Development
    const geminiResult = await rerunGeminiPlantCareInfo(
        missingAttributes,
        userDocData.species,
    );
<<<<<<< HEAD
=======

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
>>>>>>> Development
}
