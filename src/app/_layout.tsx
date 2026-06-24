import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import AppTabs from '../components/app-tabs';
import AuthScreen from '../components/auth/AuthScreen';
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

                        if (currentHousehold) {
                            const currentHouseholdString = JSON.stringify({
                                id: currentHousehold,
                                name: 'Unbenannter Haushalt',
                            });

                            await AsyncStorage.setItem(
                                '@currentHousehold',
                                currentHouseholdString,
                            );
                        } else {
                            await AsyncStorage.removeItem('@currentHousehold');
                        }

                        if (households.length > 0) {
                            const userHouseholdsObj = households.map(
                                (id: string) => ({
                                    id,
                                    name: 'Unbenannter Haushalt',
                                }),
                            );
                            await AsyncStorage.setItem(
                                '@userHouseholds',
                                JSON.stringify(userHouseholdsObj),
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
