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

export async function getAmberForCurrentHousehold() {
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

    const houseDocRef = querySnapshot.docs[0].data();
    return houseDocRef.amber;
}

export async function purchaseCosmetic(url: string, amount: number) {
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
    const houseDocData = querySnapshot.docs[0].data();
    const amber = houseDocData.amber;

    if (amber < amount) {
        console.error('nicht genug Bernstein für den Kauf');
        return;
    }

    const urlParts = url.split('/');
    const firebaseUrl = urlParts[urlParts.length - 1];
    // console.log(firebaseUrl);
    // const cosmeticFieldPath = new FieldPath('lockedCosmetics', firebaseUrl);
    // console.log(cosmeticFieldPath);
    const currentLockedCosmetics = houseDocData.lockedCosmetics || {};
    const updatedLockedCosmetics = {
        ...currentLockedCosmetics,
        [firebaseUrl]: false,
    };

    await updateDoc(houseDocRef, {
        amber: increment(amount * -1),
        lockedCosmetics: updatedLockedCosmetics,
    });
    return true;
}
