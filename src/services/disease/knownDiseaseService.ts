import { KnownDisease } from '../../database/types/KnownDisease';
import { generateDiseaseInfo } from '../../utils/gemini-api';
import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';



const db = getFirestore();

export const KnownDiseaseService = {

    async getKnownDiseaseByName(diseaseName: string): Promise<KnownDisease | null> {
            if (!diseaseName) throw new Error('diseaseName ist undefined');
        
            const q = query(
                collection(db, 'knownDisease'),
                where('diseaseName', '==', diseaseName), // __name__ = documentnt id
            );
        
            const querySnapshot = await getDocs(q);
            console.log(`${querySnapshot}`)
            if (querySnapshot.empty) {
                return null;
            }
        
            const knownDiseaseDoc = querySnapshot.docs[0];
            return {
                id: knownDiseaseDoc.id,
                ...knownDiseaseDoc.data(),
            } as KnownDisease;
    },

    async createKnownDisease(diseaseName: string) {
        try {
            // call Gemini and fill out KnownDiseaseData
            const diseaseInfo = await generateDiseaseInfo(diseaseName);

            const docRef = await addDoc(collection(db, 'knownDisease'), {
                diseaseName: diseaseName,
                ...diseaseInfo});
        } catch (error) {
            console.error(
                'Fehler beim Erstellen der Pflanze in Firestore:',
                error,
            );
            throw error;
        }
    },

    async checkIfKnownDiseaseExists(diseaseName: string):  Promise<boolean> {
        const q = query(
            collection(db, 'knownDisease'),
            where('diseaseName', '==', diseaseName),
        );

        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            console.log(`No Disease was found :/ ${diseaseName}`);
            // addPlantToKnownPlants()
            return false;
        } else {
            console.log(`${diseaseName} was found in knownPlants :)`);
            return true
        }
    },
};
