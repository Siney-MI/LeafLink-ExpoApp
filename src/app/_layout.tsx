import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { AnimatedSplashOverlay } from '../components/animated-icon';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';
import { AuthProvider } from '../context/auth-context';
import '../global.css';

function Root() {
    // const { user, loading } = useAuth();
    // const [isStorageSynced, setIsStorageSynced] = useState(false);
    // const colorScheme = useColorScheme();

    // useEffect(() => {
    //     console.log("Base _layout loaded")

    //     const syncStorage = async () => {
    //         if (loading) return; //firebase lädt noch, wir warten ab
    //         if (!user) {
    //             // falls kein user da ist, cache löschen z.B nach Logout
    //             await AsyncStorage.multiRemove([
    //                 '@currentHousehold',
    //                 '@userHouseholds',
    //             ]); //gezielt nur die beiden keys löschen
    //             setIsStorageSynced(true); //synchronisation ist fertig (leer)
    //             return;
    //         }

    //         setIsStorageSynced(false); //wenn fertig geladen und user da: sync starten
    //         try {
    //             const db = getFirestore();
    //             const userDocRef = doc(db, 'users', user.uid);
    //             const userDoc = await getDoc(userDocRef);

    //             if (userDoc.exists()) {
    //                 const userData = userDoc.data();
    //                 if (userData) {
    //                     const currentHousehold = userData.currentHousehold;
    //                     const households = userData.households || [];

    //                     if (currentHousehold) {
    //                         const currentHouseholdString =
    //                             typeof currentHousehold === 'string'
    //                                 ? currentHousehold
    //                                 : JSON.stringify(currentHousehold);

    //                         await AsyncStorage.setItem(
    //                             '@currentHousehold',
    //                             currentHouseholdString,
    //                         );
    //                     } else {
    //                         await AsyncStorage.removeItem('@currentHousehold');
    //                     }

    //                     if (households.length > 0) {
    //                         await AsyncStorage.setItem(
    //                             '@userHouseholds',
    //                             JSON.stringify(households),
    //                         );
    //                     } else {
    //                         await AsyncStorage.removeItem('@userHouseholds');
    //                     }
    //                 }
    //             } else {
    //                 console.log(
    //                     'No user data found in Firestore for uid:',
    //                     user.uid,
    //                 );
    //             }
    //         } catch (err) {
    //             console.error('Error fetching user data from Firestore:', err);
    //         } finally {
    //             setIsStorageSynced(true); //sync erfolgreich abgeschlossen
    //         }
    //     };

    //     syncStorage();
    // }, [user, loading]); //immer wenn user oder loading sich ändert, sync erneut starten

    // if (loading || (user && !isStorageSynced)) {

    //     return (
    //         <View style={{ flex: 1, justifyContent: 'center' }}>
    //             <ActivityIndicator />
    //         </View>
    //     );
    // }

    // if (!user) {
    //     console.log("Auth Screen rendering")
    //     return <AuthScreen />;
    // }

    console.log("Returning Main")
    return (
        // <GluestackUIProvider mode="light">
        //     <ThemeProvider
        //         value={colorScheme === 'light' ? DefaultTheme : DefaultTheme}
        //     >
        //         <AnimatedSplashOverlay />
        //         <View style={{ flex: 1 }}>
        //             <AppTabs />
        //         </View>
        //     </ThemeProvider>
        // </GluestackUIProvider>
        <AuthProvider>
            <GluestackUIProvider mode="light">
                <ThemeProvider value={DefaultTheme}>
                    <AnimatedSplashOverlay />
                    <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen
                            name="(shared)/addEditPlant"
                            options={{
                                headerShown: true,
                                //presentation: 'modal',
                                title: 'Add Plant',
                            }}
                        />
                    </Stack>
                </ThemeProvider>
            </GluestackUIProvider>
        </AuthProvider>
    );
}

export default function Layout() {
    return (
            <Root />
    );
}
