import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';

export interface PlantCareInfo {
    water_d: number;
    fert_d: number;
    repot_d: number;
    light_percentage: number;
    room_position: string;
    soil_type: string;
}

const db = getFirestore();

export async function checkIfPlantAlreadyExists(
    plantName: string,
): Promise<PlantCareInfo | null> {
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
