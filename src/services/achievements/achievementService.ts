import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { Alert } from 'react-native';
import { ACHIEVEMENTS } from './achievementTypes';

const db = getFirestore();

// Prüfe und schalte das Achievement "Erste Pflanze" frei
export const checkAndUnlockFirstPlant = async (householdId: string) => {
    // Prüfe, ob der Haushalt bereits Pflanzen hat
    const plantsRef = collection(db, 'Plants');
    const q = query(plantsRef, where('householdId', '==', householdId));
    const plantsSnapshot = await getDocs(q);

    if (plantsSnapshot.size >= 1) {
        // Haushalt hat Pflanzen → Achievement freischalten
        const achievementsRef = collection(db, 'householdAchievements');
        const q = query(
            achievementsRef,
            where('householdId', '==', householdId),
            where('type', '==', ACHIEVEMENTS.ERSTE_PFLANZE.id),
        );
        const existingAchievement = await getDocs(q);

        // Falls noch nicht freigeschaltet:
        if (existingAchievement.empty) {
            await addDoc(achievementsRef, {
                householdId,
                type: ACHIEVEMENTS.ERSTE_PFLANZE.id,
                unlocked: true,
                unlockedAt: new Date(),
            });

            //Alert anzeigen, wenn das Achievement freigeschaltet wird
            setTimeout(() => {
                Alert.alert(
                    '🎉 Achievement freigeschaltet!',
                    `Du hast das Achievement "${ACHIEVEMENTS.ERSTE_PFLANZE.title}" erreicht: ${ACHIEVEMENTS.ERSTE_PFLANZE.desc}`,
                    [{ text: 'Super!' }],
                );
            }, 4000);
        }
    }
};
