import auth from '@react-native-firebase/auth';
import {
    deleteDoc,
    doc,
    getDoc,
    getFirestore,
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
        try {
            const docSnap = await getDoc(doc(db, 'users', uid));
            if (docSnap.exists()) {
                return docSnap.data();
            }
            return null;
        } catch (error) {
            console.error('Fehler beim Abrufen des User-Profils:', error);
            throw error;
        }
    },

    async updateName(uid: string, newName: string) {
        try {
            await updateDoc(doc(db, 'users', uid), {
                username: newName,
            });
        } catch (error) {
            console.error(
                'Fehler beim Aktualisieren des Benutzernamens:',
                error,
            );
            throw error;
        }
    },

    async updateUserPassword(newPassword: string) {
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('No active user session.');

            await currentUser.updatePassword(newPassword);
        } catch (error) {
            console.error('Fehler beim Aktualisieren des Passworts:', error);
            throw error;
        }
    },

    async updateUserEmail(uid: string, newEmail: string) {
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('No active user session.');

            await currentUser.updateEmail(newEmail);

            await updateDoc(doc(db, 'users', uid), {
                email: newEmail,
            });
        } catch (error) {
            console.error('Fehler beim Aktualisieren der E-Mail:', error);
            throw error;
        }
    },

    async sendVerificationEmail() {
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('No active user session.');

            await currentUser.sendEmailVerification();
        } catch (error) {
            console.error('Fehler beim Senden der Bestätigungs-E-Mail:', error);
            throw error;
        }
    },

    async deleteUserProfile(uid: string) {
        try {
            const currentUser = auth().currentUser;
            if (!currentUser) throw new Error('No active user session.');

            await deleteDoc(doc(db, 'users', uid));

            await currentUser.delete();
        } catch (error) {
            console.error('Fehler beim Löschen des Benutzerprofils:', error);
            throw error;
        }
    },
};
