import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { AnimatedSplashOverlay } from '../components/animated-icon';
import AppTabs from '../components/app-tabs';
import AuthScreen from '../components/auth/AuthScreen';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';
import { AuthProvider, useAuth } from '../context/auth-context';
import '../global.css';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';
import { AnimatedSplashOverlay } from '../components/animated-icon';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { NotificationService } from '../services/notifications/notificationService';

function Root() {
    const { user, loading } = useAuth();
    const [isStorageSynced, setIsStorageSynced] = useState(false);
    const colorScheme = useColorScheme();

    useEffect(() => {
        NotificationService.requestPermissionsAndRegister();
    }, []);

    useEffect(() => {
        const syncStorage = async () => {
            if (loading) return; //firebase lädt noch, wir warten ab
            if (!user) {
                // falls kein user da ist, cache löschen z.B nach Logout
                await AsyncStorage.multiRemove([
                    '@currentHousehold',
                    '@userHouseholds',
                ]); //gezielt nur die beiden keys löschen
                setIsStorageSynced(true); //synchronisation ist fertig (leer)
                return;
            }

            setIsStorageSynced(false); //wenn fertig geladen und user da: sync starten
            try {
                const db = getFirestore();
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData) {
                        const currentHousehold = userData.currentHousehold;
                        const households = userData.households || [];
                        console.log('userdoc households: ' + households);

                        if (currentHousehold) {
                            const colRef = collection(db, 'houses');

                            const q = query(
                                colRef,
                                where('household_id', '==', currentHousehold),
                            );
                            const querySnapshot = await getDocs(q);
                            const householdName =
                                querySnapshot.docs[0].data().household_name;
                            //console.log('currentName:' + householdName); // klappt!

                            const currentHouseholdString = JSON.stringify({
                                id: currentHousehold,
                                name: householdName || 'Unbenannter Haushalt',
                            });

                            await AsyncStorage.setItem(
                                '@currentHousehold',
                                currentHouseholdString,
                            );
                        } else {
                            await AsyncStorage.removeItem('@currentHousehold');
                        }

                        const userhouseholds = [];

                        if (households.length > 0) {
                            for (const household of households) {
                                //console.log('household: ' + household); // klappt!
                                const colRef = collection(db, 'houses');

                                const q = query(
                                    colRef,
                                    where('household_id', '==', household),
                                );
                                const querySnapshot = await getDocs(q);
                                const householdName =
                                    querySnapshot.docs[0].data().household_name;

                                userhouseholds.push({
                                    id: household,
                                    name:
                                        householdName ||
                                        'name konnte nicht bestimmt werden',
                                });
                            }
                            // const userHouseholdsObj = households.map(
                            //     (id: string) => ({
                            //         id,
                            //         name: 'Unbenannter Haushalt',
                            //     }),
                            // );
                            await AsyncStorage.setItem(
                                '@userHouseholds',
                                JSON.stringify(userhouseholds),
                            );
                        } else {
                            await AsyncStorage.removeItem('@userHouseholds');
                        }
                    }
                } else {
                    console.log(
                        'No user data found in Firestore for uid:',
                        user.uid,
                    );
                }
            } catch (err) {
                console.error('Error fetching user data from Firestore:', err);
            } finally {
                setIsStorageSynced(true); //sync erfolgreich abgeschlossen
            }
        };

        syncStorage();
    }, [user, loading]); //immer wenn user oder loading sich ändert, sync erneut starten

    if (loading || (user && !isStorageSynced))
        return (
            <View style={{ flex: 1, justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );

    if (!user) {
        return <AuthScreen />;
    }

    return (
        <GluestackUIProvider mode="light">
            <ThemeProvider
                value={colorScheme === 'light' ? DefaultTheme : DefaultTheme}
            >
                <AnimatedSplashOverlay />
                <View style={{ flex: 1 }}>
                    <AppTabs />
                </View>
            </ThemeProvider>
        </GluestackUIProvider>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <Root />
        </AuthProvider>
    );
}
