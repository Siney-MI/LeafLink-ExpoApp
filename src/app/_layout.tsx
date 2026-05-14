import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import AppTabs from '../components/app-tabs';
import { colors } from '../constants/colors';
import { AuthProvider, useAuth } from '../context/auth-context';
import '../global.css';

function Root() {
    const { user, loading, login, guest, signUp, logout } = useAuth();

    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [passConfirm, setPassConfirm] = useState('');
    const [toast, setToast] = useState<string | null>(null);
    const [isRegistering, setIsRegistering] = useState(false);

    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(id);
    }, [toast]);

    const buttonColor = colors.green.success300;
    const buttonTextColor = colors.background.white;
    const textColor2 = colors.text.secondary;

    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const isValidPassword = (password: string): boolean => {
        return password.length >= 6;
    };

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
                            // sichergehen, dass currentHousehold als String abgelegt wird
                            const currentHouseholdString =
                                typeof currentHousehold === 'string'
                                    ? currentHousehold
                                    : JSON.stringify(currentHousehold);

                            await AsyncStorage.setItem(
                                '@currentHousehold',
                                currentHouseholdString,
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
        return (
            <View style={styles.global}>
                <View style={styles.loginContainer}>
                    <View style={styles.header}>
                        <Image
                            source={require('../../assets/images/logo/leaf_back.png')}
                            style={styles.logo}
                        />
                    </View>
                    <Text style={styles.title}>LeafLink</Text>
                </View>

                <View style={{ width: '100%' }}>
                    <Text style={styles.sectionLabel}>
                        {isRegistering ? 'Konto erstellen' : 'Login'}
                        {/* wenn isRegistering= true --> Nutzer will sich registrieren (Konto erstellen), false --> Nutzer will sich einloggen (login) */}
                    </Text>
                    <TextInput
                        placeholder="E-Mail"
                        placeholderTextColor={textColor2}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        style={styles.inputStyle}
                    />
                    <TextInput
                        placeholder="Passwort"
                        placeholderTextColor={textColor2}
                        value={pass}
                        onChangeText={setPass}
                        secureTextEntry
                        style={styles.inputStyle}
                    />

                    {isRegistering && (
                        <TextInput
                            placeholder="Passwort bestätigen"
                            placeholderTextColor={textColor2}
                            value={passConfirm}
                            onChangeText={setPassConfirm}
                            secureTextEntry
                            style={styles.inputStyle}
                        />
                    )}

                    {!isRegistering && (
                        <View style={styles.forgotPasswordContainer}>
                            <Pressable
                                onPress={() =>
                                    console.log('Passwort vergessen gedrückt')
                                }
                            >
                                <Text style={styles.forgotPasswordText}>
                                    Passwort vergessen?
                                </Text>
                            </Pressable>
                        </View>
                    )}

                    <Pressable
                        style={styles.loginButton}
                        onPress={() => {
                            if (!email.trim()) {
                                setToast(
                                    'Bitte geben Sie eine E-Mail-Adresse ein.',
                                );
                                return;
                            }
                            if (!pass) {
                                setToast('Bitte geben Sie ein Passwort ein.');
                                return;
                            }

                            if (isRegistering) {
                                if (!isValidEmail(email)) {
                                    setToast('E-Mail-Adresse ungültig.');
                                    return;
                                }
                                if (!isValidPassword(pass)) {
                                    setToast(
                                        'Passwort muss mindestens 6 Zeichen lang sein.',
                                    );
                                    return;
                                }
                                if (pass !== passConfirm) {
                                    setToast(
                                        'Passwörter stimmen nicht überein.',
                                    );
                                    return;
                                }
                                signUp(email, pass).catch((e: any) => {
                                    setToast('Registrierung fehlgeschlagen.');
                                });
                            } else {
                                login(email, pass).catch((e: any) => {
                                    setToast(
                                        'E-Mail oder Passwort ist falsch.',
                                    );
                                });
                            }
                        }}
                    >
                        <Text style={styles.buttonText}>
                            {isRegistering ? 'SIGN UP' : 'LOGIN'}
                        </Text>
                    </Pressable>
                </View>

                <View style={styles.footer}>
                    {!isRegistering ? ( //Ist nutzer im login
                        <>
                            <Pressable
                                style={styles.guestButton}
                                onPress={guest}
                            >
                                <Text
                                    style={{
                                        color: buttonColor,
                                        fontWeight: 'bold',
                                    }}
                                >
                                    GUEST LOGIN
                                </Text>
                            </Pressable>
                            <Text style={{ color: textColor2 }}>
                                Noch keinen Account?
                                <Text
                                    onPress={() => setIsRegistering(true)}
                                    style={{
                                        color: buttonColor,
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {'  '}
                                    SIGN UP
                                </Text>
                            </Text>
                        </>
                    ) : (
                        <Text style={{ color: textColor2 }}>
                            Hast du schon einen Acount?
                            <Text
                                onPress={() => setIsRegistering(false)}
                                style={{
                                    color: buttonColor,
                                    fontWeight: 'bold',
                                }}
                            >
                                {'  '}
                                LOGIN
                            </Text>
                        </Text>
                    )}
                </View>

                {toast && (
                    <View style={styles.toastOverlay}>
                        <Text style={styles.toastText}>{toast}</Text>
                    </View>
                )}
            </View>
        );
    }
    return (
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
    );
}

const styles = StyleSheet.create({
    // das tied alles zusammen
    global: {
        flex: 1,
        backgroundColor: colors.background.white,
        paddingHorizontal: 30,
        paddingTop: 60,
        paddingBottom: 20,
    },

    //um was in die Mitte zu bekommen :)
    center: {
        flex: 1, // box deht sich aus um gesamten space zu füllen
        justifyContent: 'center', // zentriert inhalt vertikal
        alignItems: 'center',
    }, //znetriert inhalt horizontal

    //für login elemente
    loginContainer: {
        paddingHorizontal: 30,
        paddingTop: 100,
        paddingBottom: 40,
        justifyContent: 'center',
    },

    header: {
        alignItems: 'center',
        width: '100%',
    },

    logo: {
        width: 100,
        height: 100,
        resizeMode: 'contain', //macht das das bild so skalliert wird, das es vollsändig innerhalb des rahmens sichtbar ist also hier 100x100
    },

    title: {
        fontSize: 36,
        fontWeight: 'bold',
        marginTop: 10,
        color: colors.green.success300,
        textAlign: 'center',
    },

    //Für so zwischenüberschriften
    sectionLabel: {
        textAlign: 'center',
        color: colors.text.secondary,
        marginBottom: 20,
        fontSize: 16,
        fontWeight: '500',
    },

    //styling für die eingabefelder
    inputStyle: {
        borderWidth: 1,
        padding: 15,
        borderRadius: 12,
        color: colors.text.main,
        borderColor: colors.background.white,
        backgroundColor: colors.background.white,
        marginBottom: 15,
        fontSize: 16,
    },

    loginButton: {
        backgroundColor: colors.green.success300,
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
    },

    buttonText: {
        color: colors.background.white,
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },

    footer: {
        alignItems: 'center',
        width: '100%',
    },

    guestButton: {
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderRadius: 12,
        padding: 15,
        width: '100%',
        alignItems: 'center',
        marginBottom: 20,
    },
    toastOverlay: {
        position: 'absolute',
        left: 20,
        right: 20,
        top: 60,
        zIndex: 1000,
        backgroundColor: colors.error.red,
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
    },
    toastText: {
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
    },

    forgotPasswordContainer: {
        width: '100%',
        alignItems: 'center', // Schiebt den Inhalt nach rechts
        marginBottom: 20,
    },

    forgotPasswordText: {
        color: colors.green.success300,
        fontSize: 14,
        fontWeight: '600',
    },
});

export default function Layout() {
    return (
        <AuthProvider>
            <Root />
        </AuthProvider>
    );
}
