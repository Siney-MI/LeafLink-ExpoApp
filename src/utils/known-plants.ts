import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';

const db = getFirestore();

export async function checkIfPlantAlreadyExists(plantName: string): Promise<{
    water_d: number;
    fert_d: number;
    repot_d: number;
    light_percentage: number;
} | null> {
    const q = query(
        collection(db, 'knownPlants'),
        where('species', '==', plantName),
    );

    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        console.log(`No Plant was found :/ Adding the plant ${plantName}`);
        // addPlantToKnownPlants()
        return null;
    } else {
        console.log(`${plantName} was found in knownPlants :)`);
        const result = querySnapshot.docs[0].data();
        const water_d = result.days_until_watering;
        const fert_d = result.days_until_fertilising;
        const repot_d = result.days_until_repotting;
        const light_percentage = result.light_required;

        return { water_d, fert_d, repot_d, light_percentage };
    }
}

export async function addPlantToKnownPlants(
    species: string,
    water_d: number,
    fert_d: number,
    repot_d: number,
    light_percentage: number,
) {
    const docRef = await addDoc(collection(db, 'knownPlants'), {
        species: species,
        days_until_watering: water_d,
        days_until_fertilising: fert_d,
        days_until_repotting: repot_d,
        light_required: light_percentage,
    });

    console.log(
        `Plant '${species}' was added to knownPlants with id: ${docRef.id} :)`,
    );
}
