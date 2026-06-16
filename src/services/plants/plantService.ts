import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';
import { Plant } from '../../database/types/Plants';

const db = getFirestore();

export const PlantService = {
    // alle pflanzen von haushalt
    async getPlantsForHousehold(householdId: string): Promise<Plant[]> {
        if (!householdId) throw new Error('householdId ist undefined');

        const q = query(
            collection(db, 'Plants'),
            where('householdId', '==', householdId),
        );

        const querySnapshot = await getDocs(q);
        const plants = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as Plant[];

        return plants;
    },

    // pflanzen "live" halten ig
    observePlantsForHousehold(
        householdId: string,
        callback: (plants: Plant[]) => void,
    ): () => void {
        if (!householdId) throw new Error('householdId ist undefined');

        const q = query(
            collection(db, 'Plants'),
            where('householdId', '==', householdId),
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const plants = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Plant[];
            callback(plants);
        });

        return unsubscribe;
    },

    // CR(EAD)UD
    async getPlantById(plantId: string): Promise<Plant | null> {
        if (!plantId) throw new Error('plantId ist undefined');

        const docRef = doc(db, 'Plants', plantId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            return null;
        }

        return {
            id: docSnap.id,
            ...docSnap.data(),
        } as Plant;
    },

    // C(REATE)RUD
    async createPlant(
        plantData: Omit<
            Plant,
            | 'id'
            | 'Created_at'
            | 'Last_watered'
            | 'Last_fertilised'
            | 'Last_repotted'
        >,
    ): Promise<string> {
        try {
            const docRef = await addDoc(collection(db, 'Plants'), {
                ...plantData,
                Created_at: serverTimestamp(),
                Last_watered: serverTimestamp(),
                Last_fertilised: serverTimestamp(),
                Last_repotted: serverTimestamp(),
            });
            return docRef.id;
        } catch (error) {
            console.error(
                'Fehler beim Erstellen der Pflanze in Firestore:',
                error,
            );
            throw error;
        }
    },

    // CRU(PDATE)D
    async updatePlant(plantId: string, updates: Partial<Plant>): Promise<void> {
        if (!plantId) throw new Error('plantId ist undefined');

        try {
            await setDoc(doc(db, 'Plants', plantId), updates, { merge: true });
        } catch (error) {
            console.error(
                'Fehler beim Aktualisieren der Pflanze in Firestore:',
                error,
            );
            throw error;
        }
    },

    // CRUD(ELETE)
    async deletePlant(plantId: string): Promise<void> {
        if (!plantId) throw new Error('plantId ist undefined');

        try {
            await deleteDoc(doc(db, 'Plants', plantId));
        } catch (error) {
            console.error(
                'Fehler beim Löschen der Pflanze in Firestore:',
                error,
            );
            throw error;
        }
    },

    observePlant(
        plantId: string,
        callback: (plant: Plant | null) => void,
    ): () => void {
        if (!plantId) throw new Error('plantId ist undefined');

        const docRef = doc(db, 'Plants', plantId);
        return onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                callback({ id: docSnap.id, ...docSnap.data() } as Plant);
            } else {
                callback(null);
            }
        });
    },

    async waterPlant(plantId: string): Promise<void> {
        await updateDoc(doc(db, 'Plants', plantId), {
            Last_watered: serverTimestamp(),
        });
    },

    async fertilisePlant(plantId: string): Promise<void> {
        await updateDoc(doc(db, 'Plants', plantId), {
            Last_fertilised: serverTimestamp(),
        });
    },

    async repottPlant(plantId: string): Promise<void> {
        await updateDoc(doc(db, 'Plants', plantId), {
            Last_repotted: serverTimestamp(),
        });
    },
};
