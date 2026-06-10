import { doc, getFirestore, setDoc } from '@react-native-firebase/firestore';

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

    // eventuell später mehr kram, so updateprofile() und sowas
};
