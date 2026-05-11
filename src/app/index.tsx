import {
    addDoc,
    collection,
    getFirestore,
    doc,
    getDocs,
    limit,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
} from '@react-native-firebase/firestore';
import * as Device from 'expo-device';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/auth-context';

import { AnimatedIcon } from '../components/animated-icon';
import { HintRow } from '../components/hint-row';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { WebBadge } from '../components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '../constants/theme';

import { HouseholdModal } from '../components/ownComponents/houseHoldDialog';
import AsyncStorage from '@react-native-async-storage/async-storage';

function getDevMenuHint() {
    if (Platform.OS === 'web') {
        return <ThemedText type="small">use browser devtools</ThemedText>;
    }
    if (Device.isDevice) {
        return (
            <ThemedText type="small">
                shake device or press <ThemedText type="code">m</ThemedText> in
                terminal
            </ThemedText>
        );
    }
    const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
    return (
        <ThemedText type="small">
            press <ThemedText type="code">{shortcut}</ThemedText>
        </ThemedText>
    );
}

export default function HomeScreen() {
    const [lastMessage, setLastMessage] = useState<string | null>(null);
    const [loggedIn, setLoggedIn] = useState(false); // Simulierter Login-Status
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);

    useEffect(() => {
        const db = getFirestore();
        const colRef = collection(db, 'connection_tests');
        const q = query(colRef, orderBy('timestamp', 'desc'), limit(1));

        // Read: Listen to the latest document in 'connection_tests'
        const subscriber = onSnapshot(
            q,
            (querySnapshot) => {
                if (!querySnapshot.empty) {
                    const data = querySnapshot.docs[0].data();
                    setLastMessage(data.message || 'No message content');
                } else {
                    setLastMessage('No documents found in collection');
                }
            },
            (err) => {
                console.error('Firestore Read Error:', err);
                setError(`Read Error: ${err.message}`);
            },
        );

        return () => subscriber();
    }, []);

    useEffect(() => {
        const checkHouseholdStatus = async () => {
            try {
                const userHouseholds =
                    await AsyncStorage.getItem('@userHouseholds');
                const currentHousehold =
                    await AsyncStorage.getItem('@currentHousehold');

                // Falls KEIN aktueller Haushalt UND KEINE Haushalts-IDs → Modal anzeigen
                if (!userHouseholds && !currentHousehold) {
                    setShowHouseholdModal(true);
                    return;
                }

                // Falls @userHouseholds existiert, prüfe alle Haushalte, ob der User Mitglied ist
                if (userHouseholds) {
                    const householdIds = JSON.parse(userHouseholds).filter(
                        (id: string) => id && typeof id === 'string',
                    );
                    const db = getFirestore();
                    let isMemberOfAnyHousehold = false;

                    // 👇 Lade ALLE Haushalte und prüfe, ob user.uid in members ist
                    const housesSnapshot = await getDocs(
                        collection(db, 'houses'),
                    );
                    for (const houseDoc of housesSnapshot.docs) {
                        const householdData = houseDoc.data();
                        if (householdData?.members?.includes(user?.uid)) {
                            isMemberOfAnyHousehold = true;
                            break; // User ist Mitglied in mindestens einem Haushalt
                        }
                    }

                    setShowHouseholdModal(!isMemberOfAnyHousehold);
                } else {
                    setShowHouseholdModal(true);
                }
            } catch (error) {
                console.error('Fehler in checkHouseholdStatus:', error);
                setShowHouseholdModal(true);
            }
        };
        checkHouseholdStatus();
    }, [user]);

    const testAddDocument = async () => {
        setLoading(true);
        setError(null);
        try {
            const db = getFirestore();
            const colRef = collection(db, 'connection_tests');

            // Write: Add a new document with a timestamp
            await addDoc(colRef, {
                message: `Test connection at ${new Date().toLocaleTimeString()}`,
                timestamp: serverTimestamp(),
            });
        } catch (err: any) {
            console.error('Firestore Write Error:', err);
            setError(`Write Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                {showHouseholdModal && (
                    <HouseholdModal
                        isVisible={showHouseholdModal}
                        onClose={() => setShowHouseholdModal(false)}
                        userId={user?.uid || 'unknown_user'}
                    />
                )}
                <ThemedView style={styles.heroSection}>
                    <AnimatedIcon />
                    <ThemedText type="subtitle" style={styles.title}>
                        Firestore Connection Test
                    </ThemedText>
                </ThemedView>

                <ThemedView
                    type="backgroundElement"
                    style={styles.stepContainer}
                >
                    <ThemedText type="smallBold">Connection Status:</ThemedText>
                    {error ? (
                        <ThemedText style={{ color: '#ff4444' }}>
                            {error}
                        </ThemedText>
                    ) : (
                        <ThemedText type="code" style={styles.lastMessage}>
                            {'Connecting...'}
                        </ThemedText>
                    )}

                    <TouchableOpacity
                        onPress={testAddDocument}
                        disabled={loading}
                        style={[styles.button, loading && { opacity: 0.5 }]}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <ThemedText style={styles.buttonText}>
                                Add Test Document
                            </ThemedText>
                        )}
                    </TouchableOpacity>
                </ThemedView>

                <ThemedView
                    type="backgroundElement"
                    style={styles.stepContainer}
                >
                    <HintRow
                        title="Collection"
                        hint={
                            <ThemedText type="code">
                                connection_tests
                            </ThemedText>
                        }
                    />
                    <HintRow title="Dev tools" hint={getDevMenuHint()} />
                </ThemedView>

                {Platform.OS === 'web' && <WebBadge />}
            </SafeAreaView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: Spacing.four,
        alignItems: 'center',
        gap: Spacing.three,
        paddingBottom: BottomTabInset + Spacing.three,
        maxWidth: MaxContentWidth,
    },
    heroSection: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        paddingHorizontal: Spacing.four,
        gap: Spacing.four,
    },
    title: {
        textAlign: 'center',
    },
    lastMessage: {
        marginVertical: Spacing.two,
        padding: Spacing.two,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: Spacing.one,
    },
    button: {
        backgroundColor: '#3c87f7',
        paddingVertical: Spacing.two,
        paddingHorizontal: Spacing.four,
        borderRadius: Spacing.two,
        alignItems: 'center',
        marginTop: Spacing.two,
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: '600',
    },
    stepContainer: {
        gap: Spacing.two,
        alignSelf: 'stretch',
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.four,
        borderRadius: Spacing.four,
    },
});
