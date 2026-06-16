import {
    doc,
    getDoc,
    getFirestore,
    onSnapshot,
    setDoc,
    updateDoc,
} from '@react-native-firebase/firestore';

const db = getFirestore();

export const UserService = {
    async createUserProfile(uid: string, email: string, username: string = '') {
        try {
            await setDoc(doc(db, 'users', uid), {
                email: email,
                username: username,
                households: [],
                currentHousehold: null,
            });
        } catch (error) {
            console.error(
                'Fehler beim Erstellen des User-Profils in Firestore:',
                error,
            );
            throw error;
        }
    },

    async getUserProfile(uid: string) {
        if (!uid) throw new Error('uid ist undefined');
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        return userDoc.exists() ? userDoc.data() : null;
    },

    observeUser(uid: string, callback: (data: any) => void): () => void {
        const docRef = doc(db, 'users', uid);
        return onSnapshot(docRef, (docSnap) => {
            callback(
                docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null,
            );
        });
    },

    async updateUserCurrentHousehold(uid: string, householdId: string) {
        const docRef = doc(db, 'users', uid);
        await updateDoc(docRef, { currentHousehold: householdId });
    },
    // eventuell später mehr kram, so updateprofile() und sowas
};
