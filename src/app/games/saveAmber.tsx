import {
    collection,
    getDocs,
    getFirestore,
    increment,
    query,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';
import { HouseholdService } from '../../services/households/householdService';

export default async function saveAmber(amount: number) {
    const db = getFirestore();
    const currentHousehold = await HouseholdService.getCurrentHouseholdId();

    if (!currentHousehold) {
        throw new Error('Kein aktueller Haushalt gefunden');
    }

    const q = query(
        collection(db, 'houses'),
        where('household_id', '==', currentHousehold),
    );
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        throw new Error('Haushaltsdokument nicht gefunden');
    }

    const houseDocRef = querySnapshot.docs[0].ref;
    await updateDoc(houseDocRef, {
        amber: increment(amount),
    });
}
