import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
// Spiele-Buttons
const games = [{ id: 'quiz', name: 'Quiz', disabled: false }];

export default function GamesScreen() {
    const db = getFirestore();
    const [plants, setPlants] = useState<any[]>([]);
    const [selectedPlant, setSelectedPlant] = useState<any>(null);
    const [activeHousehold, setActiveHousehold] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Aktiven Haushalt und Pflanzen laden
    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                try {
                    //aktuelle Haushalts-ID aus AsyncStorage
                    const currentHouseholdId =
                        await AsyncStorage.getItem('@currentHousehold');
                    if (!currentHouseholdId) {
                        setActiveHousehold(null);
                        setPlants([]);
                        setLoading(false);
                        return;
                    }

                    //haushaltsname aus houses-Collection laden
                    const housesQuery = query(
                        collection(db, 'houses'),
                        where('household_id', '==', currentHouseholdId),
                    );
                    const housesSnapshot = await getDocs(housesQuery);
                    if (housesSnapshot.empty) {
                        setActiveHousehold(null);
                        setPlants([]);
                        setLoading(false);
                        return;
                    }
                    const householdData = housesSnapshot.docs[0].data();

                    //aktiven Haushalt setzen
                    setActiveHousehold({
                        id: currentHouseholdId,
                        name:
                            householdData.household_name ||
                            'Unbenannter Haushalt',
                    });

                    //Pflanzen laden
                    const plantsQuery = query(
                        collection(db, 'Plants'),
                        where('householdId', '==', currentHouseholdId),
                    );
                    const plantsSnapshot = await getDocs(plantsQuery);
                    setPlants(
                        plantsSnapshot.docs.map((doc) => ({
                            id: doc.id,
                            ...doc.data(),
                        })),
                    );
                } catch (error) {
                    console.error('Fehler:', error);
                    Alert.alert(
                        'Fehler',
                        'Daten konnten nicht geladen werden.',
                    );
                } finally {
                    setLoading(false);
                }
            };

            loadData();
        }, [db]),
    );

    if (loading) {
        return (
            <ThemedView
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <ThemedText>Lade Daten...</ThemedText>
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <View style={styles.content}>
                <Pressable onPress={() => router.push('/games/millionaire')}>
                    <Text>Millionaire Quiz starten</Text>
                </Pressable>
                {/* Header */}
                <ThemedText style={styles.heading}>Games</ThemedText>

                {/* Haushalts-Anzeige (wie in der Pflanzen-Seite) */}
                {activeHousehold ? (
                    <View style={styles.householdCard}>
                        <ThemedText style={styles.householdLabel}>
                            Haushalt:
                        </ThemedText>
                        <View style={styles.householdDropdown}>
                            <ThemedText style={styles.householdName}>
                                {activeHousehold.name}
                            </ThemedText>
                        </View>
                    </View>
                ) : (
                    <View style={styles.warningContainer}>
                        <ThemedText style={styles.warningText}>
                            Kein Haushalt ausgewählt. Bitte wähle einen Haushalt
                            in der Pflanzen-Seite aus!
                        </ThemedText>
                    </View>
                )}

                {/* Pflanzen-Liste */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionTitle}>
                        Wähle eine Pflanze aus:
                    </ThemedText>
                    {plants.length > 0 ? (
                        <FlatList
                            data={plants}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => setSelectedPlant(item)}
                                    style={[
                                        styles.plantCard,
                                        selectedPlant?.id === item.id &&
                                            styles.selectedPlantCard,
                                    ]}
                                >
                                    <View style={styles.plantRow}>
                                        <ThemedText style={styles.plantName}>
                                            {item.Name || item.name}
                                        </ThemedText>
                                        {selectedPlant?.id === item.id}
                                    </View>
                                </TouchableOpacity>
                            )}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.listContent}
                        />
                    ) : (
                        <View style={styles.warningContainer}>
                            <ThemedText style={styles.warningText}>
                                Keine Pflanzen in diesem Haushalt gefunden.
                            </ThemedText>
                        </View>
                    )}
                </View>

                {/* Spiele-Buttons (grüner Stil) */}
                <View style={styles.gamesContainer}>
                    <View style={styles.gamesRow}>
                        {games.map((game) => (
                            <TouchableOpacity
                                key={game.id}
                                onPress={() => {
                                    if (!selectedPlant) {
                                        Alert.alert(
                                            'Info',
                                            'Bitte wähle zuerst eine Pflanze aus!',
                                        );
                                        return;
                                    }
                                    // router.push('/games/quiz');
                                    // MUSS AUSKOMMENTIERT WERDEN, SONST FEHLER, WEIL DIESE SEITE NOCH NICHT EXISTIERT
                                }}
                                disabled={!selectedPlant || game.disabled}
                                style={[
                                    styles.gameButton,
                                    (!selectedPlant || game.disabled) &&
                                        styles.gameButtonDisabled,
                                ]}
                            >
                                <ThemedText style={styles.gameButtonText}>
                                    {game.name}
                                </ThemedText>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        </ThemedView>
    );
}

// ========== styles ==========
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.background,
    },
    heading: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 12,
        color: colors.text.main,
        textAlign: 'center',
    },
    // --- Haushalts-Anzeige ---
    householdCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    householdLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text.main,
        marginRight: 8,
    },
    householdDropdown: {
        flex: 1,
        padding: 8,
        backgroundColor: '#f0fdf4',
        borderRadius: 6,
    },
    householdName: {
        fontWeight: 'bold',
        color: colors.text.main,
    },
    // --- Pflanzen-Liste ---
    section: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
        color: colors.text.main,
    },
    plantCard: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 8,
        marginVertical: 4,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    selectedPlantCard: {
        backgroundColor: '#e0f2e6',
        borderColor: '#4ade80',
    },
    plantRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    plantName: {
        fontSize: 16,
        color: colors.text.main,
    },
    chevron: {
        color: '#4ade80',
        fontSize: 18,
    },
    listContent: {
        paddingBottom: 20,
    },
    // --- Spiele-Buttons ---
    gamesContainer: {
        marginTop: 'auto',
        paddingBottom: 20,
    },
    gamesRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    gameButton: {
        backgroundColor: '#4ade80',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        minWidth: 120,
    },
    gameButtonDisabled: {
        backgroundColor: '#9ca3af',
    },
    gameButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    // --- Warnungen ---
    warningContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    warningText: {
        color: colors.text.blueGray || 'red',
        textAlign: 'center',
    },
});
