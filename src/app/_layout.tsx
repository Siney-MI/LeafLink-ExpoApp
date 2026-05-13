import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Button,
    Text,
    TextInput,
    useColorScheme,
    View,
} from 'react-native';
import AppTabs from '../components/app-tabs';
import { AuthProvider, useAuth } from '../context/auth-context';
import '../global.css';

function Root() {
    const { user, loading, login, guest, logout } = useAuth();
    const scheme = useColorScheme(); // checkt dark/light mode

    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [error, setError] = useState('');

    // textfarbe festlegen schwarz/weiß für light/dark-mode
    const textColor = scheme === 'dark' ? '#fff' : '#000';
    const borderColor = scheme === 'dark' ? '#444' : '#ccc';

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
        //wenn user nicht eingeloggt ist, zeige login screen
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    padding: 40,
                    gap: 15,
                    backgroundColor: scheme === 'dark' ? '#111' : '#fff',
                }}
            >
                <Text
                    style={{
                        fontSize: 24,
                        textAlign: 'center',
                        marginBottom: 20,
                        color: textColor,
                        fontWeight: 'bold',
                    }}
                >
                    LeafLink
                </Text>
                <TextInput
                    placeholder="E-Mail"
                    placeholderTextColor="#888"
                    value={email}
                    onChangeText={setEmail} // speichert die eingabe in email variable
                    style={{
                        borderWidth: 1,
                        padding: 12,
                        borderRadius: 8,
                        color: textColor,
                        borderColor: borderColor,
                    }}
                />
                <TextInput
                    placeholder="Passwort"
                    placeholderTextColor="#888"
                    value={pass}
                    onChangeText={setPass}
                    secureTextEntry
                    style={{
                        borderWidth: 1,
                        padding: 12,
                        borderRadius: 8,
                        color: textColor,
                        borderColor: borderColor,
                    }}
                />
                <Button
                    title="Einloggen"
                    onPress={() =>
                        login(email, pass).catch((e: any) =>
                            setError(e.message),
                        )
                    }
                />
                {error ? (
                    <Text style={{ color: '#ff4444', textAlign: 'center' }}>
                        {error}
                    </Text>
                ) : null}
                <View style={{ height: 10 }} />
                <Button
                    title="Als Gast fortfahren"
                    onPress={guest}
                    color="gray"
                />
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <AppTabs />
            <Button title="Logout" onPress={logout} color="red" />
        </View>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <Root />
        </AuthProvider>
    );
}
