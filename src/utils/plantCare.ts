import { Plant } from '@/database/types/Plants';
import {
    doc,
    serverTimestamp,
    updateDoc,
    getFirestore,
} from '@react-native-firebase/firestore';
import { gainHealth } from './health';

const db = getFirestore();

export async function waterPlantById(plant: Plant) {

    // Last_watered updaten
    const plantRef = doc(db, 'Plants', plant.id);
    await updateDoc(plantRef, {
        Last_watered: serverTimestamp(),
    });


    // Leben updaten, wenn nötig
    await gainHealth(plant);


}

export async function repotPlantById(plant: Plant) {

    // Last_watered updaten
    const plantRef = doc(db, 'Plants', plant.id);
    await updateDoc(plantRef, {
        Last_repotted: serverTimestamp(),
    });
}

export async function fertilizePlantById(plant: Plant) {

    //  Last_fertilised updaten
    const plantRef = doc(db, 'Plants', plant.id);
    await updateDoc(plantRef, {
        Last_fertilised: serverTimestamp(),
    });


    // Leben updaten, wenn nötig
    await gainHealth(plant);


}
