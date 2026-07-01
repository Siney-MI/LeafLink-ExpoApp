import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    FieldValue,
    addDoc,
    collection,
    doc,
    getDocs,
    getFirestore,
    query,
    setDoc,
    where,
} from '@react-native-firebase/firestore';
import { Household } from '../../database/types/Households';

const db = getFirestore();

export const HouseholdService = {
    // gucken ob user bereits lokal in einem household is
    async hasCurrentHousehold(): Promise<boolean> {
        const currentHousehold =
            await AsyncStorage.getItem('@currentHousehold');
        return !!currentHousehold;
    },

    async saveHouseholdLocally(householdId: string, householdName: string) {
        if (!householdId) throw new Error('householdId ist undefined');

        const userHouseholdsStr = await AsyncStorage.getItem('@userHouseholds');
        let currentHouseholds: { id: string; name: string }[] = [];

        if (userHouseholdsStr) {
            try {
                currentHouseholds = JSON.parse(userHouseholdsStr);
            } catch {
                currentHouseholds = [];
            }
        }

        // guckem ob die ID schon im array is
        const exists = currentHouseholds.some((h) => h.id === householdId);
        if (!exists) {
            currentHouseholds.push({ id: householdId, name: householdName });
            await AsyncStorage.setItem(
                '@userHouseholds',
                JSON.stringify(currentHouseholds),
            );
        }

        // aktuellen household als objekt speichern
        await AsyncStorage.setItem(
            '@currentHousehold',
            JSON.stringify({ id: householdId, name: householdName }),
        );
    },

    // household erstleen und user lokal aktualisieren
    async createHousehold(
        name: string,
        password: string,
        rooms: string[],
        userId: string,
    ): Promise<Household> {
        const householdData: Household = {
            id: '',
            household_id: Math.random().toString(36).substring(2, 11),
            household_name: name,
            household_password: password,
            owner: userId,
            members: [userId],
            rooms: rooms.filter((r) => r.trim() !== ''),
            lockedCosmetics: {
                'brille1_zfmaau.png': true,
                'brille2_k04ztb.png': true,
                'hut1_lshtfg.png': true,
            },
            amber: 0,
        };
        console.log('Hier gucken:!!!' + JSON.stringify(householdData));

        // household in db anlegen
        await addDoc(collection(db, 'houses'), householdData);

        // user in db aktualisieren
        await setDoc(
            doc(db, 'users', userId),
            {
                currentHousehold: householdData.household_id,
                households: FieldValue.arrayUnion(householdData.household_id),
            },
            { merge: true },
        );

        // local sotorage updaten
        await this.saveHouseholdLocally(
            householdData.household_id,
            householdData.household_name,
        );

        return householdData;
    },

    //  bestehenden household beitreten und aktualisieren von user + db + lokal
    async joinHousehold(
        joinId: string,
        joinPassword: string,
        userId: string,
    ): Promise<Household> {
        const q = query(
            collection(db, 'houses'),
            where('household_id', '==', joinId),
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            throw new Error('Haushalt nicht gefunden.');
        }

        const houseDoc = querySnapshot.docs[0];
        const houseData = houseDoc.data() as Household;

        if (houseData.household_password !== joinPassword) {
            throw new Error('Falsche Haushalts-ID oder Pin.');
        }

        // neues mitglied beim household adden
        await setDoc(
            doc(db, 'houses', houseDoc.id),
            { members: FieldValue.arrayUnion(userId) },
            { merge: true },
        );

        // userdoc aktualisieren
        await setDoc(
            doc(db, 'users', userId),
            {
                currentHousehold: joinId,
                households: FieldValue.arrayUnion(joinId),
            },
            { merge: true },
        );

        // lokal aktuelisieren
        await this.saveHouseholdLocally(
            houseData.household_id,
            houseData.household_name,
        );

        return houseData;
    },

    async getCurrentHousehold(): Promise<{
        id: string;
        name: string;
    } | null> {
        const data = await AsyncStorage.getItem('@currentHousehold');

        if (!data) return null;

        try {
            const parsed = JSON.parse(data);
            if (typeof parsed === 'string') {
                return { id: parsed, name: 'Service: Unbenannter Haushalt' };
            }
            if (parsed && typeof parsed === 'object' && 'id' in parsed) {
                return parsed;
            }
            return null;
        } catch {
            return { id: data, name: 'Service: Unbenannter Haushalt' };
        }
    },

    async getCurrentHouseholdId(): Promise<string | null> {
        const household = await this.getCurrentHousehold();
        return household?.id ?? null;
    },

    async getCurrentHouseholdName(): Promise<string | null> {
        const household = await this.getCurrentHousehold();
        return household?.name ?? null;
    },

    async getHouseholdsByUserId(userId: string): Promise<Household[]> {
        const querySnapshot = await getDocs(
            query(
                collection(db, 'houses'),
                where('members', 'array-contains', userId),
            ),
        );

        return querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as Household[];
    },
};
