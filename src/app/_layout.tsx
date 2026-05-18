import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import AppTabs from '../components/app-tabs';
import AuthScreen from '../components/auth/AuthScreen';
import { colors } from '../constants/colors';
import { AuthProvider, useAuth } from '../context/auth-context';
import '../global.css';

function Root() {
    const { user, loading, logout } = useAuth();

    const buttonTextColor = colors.background.white;

    const [isStorageSynced, setIsStorageSynced] = useState(false);

    useEffect(() => {
        const syncStorage = async () => {
            if (!user) {
                await AsyncStorage.clear();
                setIsStorageSynced(false);
                return;
            }

            setIsStorageSynced(false);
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
                            await AsyncStorage.setItem(
                                '@currentHousehold',
                                currentHousehold,
                            );
                        } else {
                            await AsyncStorage.removeItem('@currentHousehold');
                        }

                        if (households.length > 0) {
                            await AsyncStorage.setItem(
                                '@userHouseholds',
                                JSON.stringify(households),
                            );
                        } else {
                            await AsyncStorage.removeItem('@userHouseholds');
                        }

                        // await updateDoc(userDocRef, {
                        //     currentHousehold: currentHousehold,
                        //     households: households
                        // });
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
                setIsStorageSynced(true);
            }
        };

        syncStorage();
    }, [user]);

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
        <>
            <View style={{ flex: 1 }}>
                <AppTabs />
                <Pressable
                    style={{
                        backgroundColor: colors.error.red,
                        padding: 12,
                        alignItems: 'center',
                        borderRadius: 8,
                        margin: 10,
                    }}
                    onPress={logout}
                >
                    <Text
                        style={{
                            color: buttonTextColor,
                            fontSize: 14,
                            fontWeight: 'bold',
                        }}
                    >
                        Logout
                    </Text>
                </Pressable>
            </View>
        </>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <Root />
        </AuthProvider>
    );
}
