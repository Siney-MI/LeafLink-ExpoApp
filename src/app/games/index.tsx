import {
    collection,
    getDocs,
    getFirestore,
    onSnapshot,
    query,
    where,
} from '@react-native-firebase/firestore';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tamagotchi } from '../../components/ownComponents/tamagotchi';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { HouseholdService } from '../../services/households/householdService';
import { Amber } from '../../utils/renderTamagotchi';

// Spiele-Buttons
const games = [
    {
        id: 'quiz',
        name: 'Quiz-Duell',
        desc: 'Teste dein Pflanzenwissen',
        icon: 'book',
        disabled: false,
    },
    {
        id: 'spaceInvaders',
        name: 'Ant Invaders',
        desc: 'Beschütze die Pflanzen',
        icon: 'gamepad',
        disabled: false,
    },
];

export default function GamesScreen() {
    const db = getFirestore();
    const [plants, setPlants] = useState<any[]>([]);
    const [selectedPlant, setSelectedPlant] = useState<any>(null);
    const [activeHousehold, setActiveHousehold] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [currentHouseholdId, setCurrentHouseholdId] = useState<string | null>(
        null,
    );
    const [loading, setLoading] = useState(true);
    const [bernstein, setBernstein] = useState(0);

    const insets = useSafeAreaInsets();
    const router = useRouter();

    useEffect(() => {
        setLoading(true);
        const fetchBernstein = async () => {
            try {
                if (!currentHouseholdId) {
                    setBernstein(0);
                    setLoading(false);
                    return;
                }

                const q = query(
                    collection(db, 'houses'),
                    where('household_id', '==', currentHouseholdId),
                );
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    const householdDoc = querySnapshot.docs[0];
                    const data = householdDoc.data();
                    setBernstein(data.amber || 0);
                } else {
                    setBernstein(0);
                }

                const unsubscribe = onSnapshot(
                    q,
                    (snapshot) => {
                        const docs = snapshot.docs.map((doc) => ({
                            id: doc.id,
                            ...doc.data(),
                        })) as any[];

                        setBernstein(docs[0]?.amber || 0);
                        setLoading(false);
                    },
                    (error) => {
                        console.error(
                            'Error fetching real-time updates: ',
                            error,
                        );
                        setLoading(false);
                    },
                );

                return () => unsubscribe();
            } catch (error) {
                console.error('Fehler beim Laden des Bernsteins: ', error);
                setBernstein(0);
                setLoading(false);
            }
        };

        fetchBernstein();
    }, [db, currentHouseholdId]);

    // Aktiven Haushalt und Pflanzen laden
    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                try {
                    //aktuelle Haushalts-ID aus AsyncStorage
                    const currentHouseholdId =
                        await HouseholdService.getCurrentHouseholdId();
                    if (!currentHouseholdId) {
                        setActiveHousehold(null);
                        setCurrentHouseholdId(null);
                        setPlants([]);
                        setLoading(false);
                        return;
                    }

                    setCurrentHouseholdId(currentHouseholdId);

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
                    const loadedPlants = plantsSnapshot.docs.map((doc) => ({
                        id: doc.id,
                        ...doc.data(),
                    }));
                    setPlants(loadedPlants);

                    if (loadedPlants.length > 0 && !selectedPlant) {
                        setSelectedPlant(loadedPlants[0]);
                    }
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
        <ThemedView style={[styles.container]}>
            <View
                style={[
                    styles.content,
                    {
                        paddingTop: Math.max(insets.top, 16),
                        paddingBottom: Math.max(insets.bottom, 16),
                    },
                ]}
            >
                {/* Haushalts-Anzeige*/}
                <View style={styles.headerDashboard}>
                    <View>
                        <Text style={styles.headerSubTitle}>
                            Aktueller Haushalt
                        </Text>
                        {activeHousehold ? (
                            <Text style={styles.headerTitle} numberOfLines={1}>
                                {activeHousehold.name}
                            </Text>
                        ) : (
                            <View style={styles.warningContainer}>
                                <ThemedText style={styles.warningText}>
                                    Kein Haushalt ausgewählt. Bitte wähle einen
                                    Haushalt in der Pflanzen-Seite aus!
                                </ThemedText>
                            </View>
                        )}
                    </View>

                    {/* Bernstein-Zähler */}
                    <View style={[styles.amberBadge, { gap: 8 }]}>
                        <Text style={styles.amberText}>{bernstein}</Text>
                        <View style={styles.amberIconWrapper}>
                            <Amber />
                        </View>
                    </View>
                </View>

                {/* Pflanzen-Liste */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionTitle}>
                        Wähle eine Pflanze aus:
                    </ThemedText>
                    {plants.length > 0 ? (
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={plants}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.horizontalListContent}
                            renderItem={({ item }) => {
                                const isSelected =
                                    selectedPlant?.id === item.id;
                                return (
                                    <TouchableOpacity
                                        onPress={() => setSelectedPlant(item)}
                                        style={[
                                            styles.plantCard,
                                            isSelected &&
                                                styles.selectedPlantCard,
                                        ]}
                                    >
                                        <View>
                                            {item.tamagotchi ? (
                                                <View
                                                    style={
                                                        styles.tamagotchiWrapper
                                                    }
                                                >
                                                    <Tamagotchi plant={item} />
                                                </View>
                                            ) : (
                                                // Fallback
                                                <View
                                                    style={
                                                        styles.fallbackIconContainer
                                                    }
                                                >
                                                    <Icons.leaf.Lib
                                                        name="leaf"
                                                        size={22}
                                                        color={
                                                            isSelected
                                                                ? 'white'
                                                                : colors.green
                                                                      .success300
                                                        }
                                                    />
                                                </View>
                                            )}
                                        </View>
                                        <View style={styles.plantRow}>
                                            <ThemedText
                                                style={[
                                                    styles.plantName,
                                                    isSelected &&
                                                        styles.selectedPlantName,
                                                ]}
                                            >
                                                {item.nickName || item.Name}
                                            </ThemedText>
                                            {selectedPlant?.id === item.id}
                                        </View>
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    ) : (
                        <View style={styles.emptyContainer}>
                            <ThemedText style={{ textAlign: 'center' }}>
                                Keine Pflanze in diesem Haushalt gefunden
                            </ThemedText>
                            
                            <Icons.sad.Lib
                                name={Icons.sad.name}
                                size={40}
                                color={colors.green.success300}
                            />
                        </View>
                    )}
                </View>

                {/* Spiele-Buttons */}
                <View style={styles.gamesContainer}>
                    <ThemedText style={styles.sectionTitle}>
                        Verfügbare Spiele:
                    </ThemedText>
                    <View style={styles.gamesColumn}>
                        {games.map((game) => {
                            const isBtnDisabled =
                                !selectedPlant || game.disabled;
                            return (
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

                                        router.push({
                                            pathname: `./games/${game.id}`,
                                            params: {
                                                plant: JSON.stringify(
                                                    selectedPlant,
                                                ),
                                            },
                                        });
                                    }}
                                    disabled={game.disabled}
                                    style={[
                                        styles.gameCard,
                                        isBtnDisabled &&
                                            styles.gameCardDisabled,
                                    ]}
                                >
                                    <View style={styles.gameCardBody}>
                                        <View
                                            style={[
                                                styles.gameIconContainer,
                                                isBtnDisabled && {
                                                    backgroundColor:
                                                        colors.blue.greyBlue,
                                                },
                                            ]}
                                        >
                                            <Icons.leaf.Lib
                                                name={game.icon as any}
                                                size={24}
                                                color="white"
                                            />
                                        </View>
                                        <View style={styles.gameMeta}>
                                            <Text style={styles.gameButtonText}>
                                                {game.name}
                                            </Text>
                                            <Text style={styles.gameDescText}>
                                                {game.desc}
                                            </Text>
                                        </View>
                                        <Icons.leaf.Lib
                                            name="chevron-right"
                                            size={16}
                                            color={colors.text.secondary}
                                        />
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </View>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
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

    // Dashboard Header
    headerDashboard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 16,
    },
    headerSubTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.text.secondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        paddingBottom: 5,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text.main,
        marginTop: 2,
    },
    amberBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.02,
        shadowRadius: 2,
        elevation: 1,
        minWidth: 70,
    },
    amberText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text.main,
        includeFontPadding: false,
    },
    amberIconWrapper: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },

    //Pflanzen-Liste
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 12,
        color: colors.text.main,
        letterSpacing: 0.2,
    },
    horizontalListContent: {
        paddingVertical: 4,
        gap: 12,
    },
    plantCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 14,
        alignItems: 'center',
        width: 100,
        borderWidth: 1,
        borderColor: colors.background.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 2,
    },

    tamagotchiWrapper: {
        width: 140,
        height: 55,
        transform: [{ scale: 0.35 }, { translateY: -25 }],
        marginBottom: 14,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },
    fallbackIconContainer: {
        height: 55,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
    },
    selectedPlantCard: {
        backgroundColor: colors.green.success300,
        borderColor: colors.green.success300,
    },

    plantRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    plantName: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.text.main,
        textAlign: 'center',
    },
    selectedPlantName: {
        color: 'white',
    },
    listContent: {
        paddingBottom: 20,
    },
    // Spiele-Buttons
    gamesContainer: {
        flex: 1,
        marginTop: 10,
    },
    gamesColumn: {
        flexDirection: 'column',
        gap: 12,
    },
    gameCard: {
        backgroundColor: 'white',
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.background.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 2,
    },
    gameCardDisabled: {
        opacity: 0.55,
    },
    gameCardBody: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    gameIconContainer: {
        width: 46,
        height: 46,
        borderRadius: 14,
        backgroundColor: colors.green.success300,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    gameMeta: {
        flex: 1,
    },
    gameButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text.main,
        textAlign: 'left',
    },
    gameDescText: {
        fontSize: 12,
        color: colors.text.secondary,
        marginTop: 2,
    },
    // Warnungen & Empty State
    warningContainer: {
        backgroundColor: '#fff3cd',
        padding: 10,
        borderRadius: 10,
        marginTop: 4,
    },
    emptyContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        backgroundColor: colors.background.white,
        padding: 16,
        borderRadius: 14,
    },
    warningText: {
        color: '#856404',
        fontSize: 13,
    },
});
