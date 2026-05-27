import {
    addDoc,
    collection,
    doc,
    getFirestore,
    onSnapshot,
    query,
    Timestamp,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';
import { Plant } from '../../database/types/Plants';

const PLAYTEST_PLANTS_DEFAULTS = [
    {
        name: '1. Pflanze Playtest',
        species: 'Bonsai',
        waterDays: 5,
        fertDays: 10,
        repotDays: 120,
        lightReq: 60,
        roomPosition: 'Fensterbank',
        description: 'Ein edler Zwergbaum für Geduldige.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565554/bonsai_ehnve4.png',
    },
    {
        name: '2. Pflanze Playtest',
        species: 'Monstera Deliciosa',
        waterDays: 7,
        fertDays: 14,
        repotDays: 180,
        lightReq: 50,
        roomPosition: 'Ecke Wohnzimmer',
        description: 'Die klassische Riesenblatt-Schönheit.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584598/monsterra_jaca2h.png',
    },
    {
        name: '3. Pflanze Playtest',
        species: 'Kaktus Spike',
        waterDays: 14,
        fertDays: 30,
        repotDays: 360,
        lightReq: 80,
        roomPosition: 'Südfenster',
        description: 'Spike der stachelige Abenteurer.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586391/kaktus_uehe00.png',
    },
    {
        name: '4. Pflanze Playtest',
        species: 'Efeu',
        waterDays: 4,
        fertDays: 8,
        repotDays: 90,
        lightReq: 40,
        roomPosition: 'Hängeregal',
        description: 'Schnellwachsend und unkompliziert.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586392/grass_senksm.png',
    },
    {
        name: '5. Pflanze Playtest',
        species: 'Aloe Vera',
        waterDays: 10,
        fertDays: 20,
        repotDays: 200,
        lightReq: 70,
        roomPosition: 'Schreibtisch',
        description: 'Heilsam und dekorativ.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586391/kaktus_uehe00.png',
    },
    {
        name: '6. Pflanze Playtest',
        species: 'Bogenhanf',
        waterDays: 12,
        fertDays: 24,
        repotDays: 240,
        lightReq: 30,
        roomPosition: 'Flur',
        description: 'Praktisch unzerstörbar.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584598/monsterra_jaca2h.png',
    },
    {
        name: '7. Pflanze Playtest',
        species: 'Friedenslilie',
        waterDays: 3,
        fertDays: 7,
        repotDays: 90,
        lightReq: 35,
        roomPosition: 'Schlafzimmer',
        description:
            'Filtert die Luft und zeigt Durst sehr deutlich.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565554/bonsai_ehnve4.png',
    },
    {
        name: '8. Pflanze Playtest',
        species: 'Glücksfeder',
        waterDays: 15,
        fertDays: 30,
        repotDays: 300,
        lightReq: 20,
        roomPosition: 'Dunkle Ecke',
        description: 'Wächst auch im tiefsten Schatten.',
        cloudinaryLeafURL:
            'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586392/grass_senksm.png',
    },
];

function getDaysSince(timestamp: any): number {
    if (!timestamp) return 999;
    const date = new Date();
    const tsDate =
        timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    const diffMs = date.getTime() - tsDate.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export default function PlaytestScreen() {
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const db = getFirestore();

    const [currentHouseholdId, setCurrentHouseholdId] = useState<string | null>(
        null,
    );
    const [playtestPlants, setPlaytestPlants] = useState<Plant[]>([]);
    const [loading, setLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [actionText, setActionText] = useState('');

    // 1. Subscribe to the user's active household
    useEffect(() => {
        if (!user?.uid) return;

        const unsubscribe = onSnapshot(
            doc(db, 'users', user.uid),
            async (snapshot) => {
                if (!snapshot.exists) return;
                const data = snapshot.data();
                const currentId = data?.currentHousehold;
                if (currentId) {
                    setCurrentHouseholdId(currentId);
                }
            },
            (error) => {
                console.error('Error listening to user changes:', error);
            },
        );

        return () => unsubscribe();
    }, [user?.uid, db]);

    // 2. Subscribe to the playtest plants inside the current household
    useEffect(() => {
        if (!currentHouseholdId) {
            setPlaytestPlants([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const colRef = collection(db, 'Plants');
        const q = query(
            colRef,
            where('householdId', '==', currentHouseholdId),
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Plant[];

                // Filter for plants whose names contain "Pflanze Playtest"
                const playtestDocs = docs
                    .filter((p) => p.Name && p.Name.includes('Pflanze Playtest'))
                    .sort((a, b) =>
                        a.Name.localeCompare(b.Name, undefined, {
                            numeric: true,
                            sensitivity: 'base',
                        }),
                    );

                setPlaytestPlants(playtestDocs);
                setLoading(false);
            },
            (error) => {
                console.error('Error fetching playtest plants:', error);
                setLoading(false);
            },
        );

        return () => unsubscribe();
    }, [currentHouseholdId, db]);

    // 3. Initialize missing playtest plants
    const handleInitialize = async () => {
        if (!currentHouseholdId) {
            Alert.alert(
                'Fehler',
                'Bitte wähle zuerst einen Haushalt in deinem Garten-Tab aus.',
            );
            return;
        }

        setActionText('Playtest-Pflanzen werden erstellt...');
        setIsActionLoading(true);
        try {
            const existingNames = playtestPlants.map((p) => p.Name);
            const missingDefaults = PLAYTEST_PLANTS_DEFAULTS.filter(
                (d) => !existingNames.includes(d.name),
            );

            if (missingDefaults.length === 0) {
                Alert.alert(
                    'Info',
                    'Alle 8 Playtest-Pflanzen existieren bereits!',
                );
                setIsActionLoading(false);
                return;
            }

            const batchPromises = missingDefaults.map(async (def) => {
                const now = new Date();
                // Playtest standard state: 1 day left until watering/fertilising
                const lastWateredTime = new Date(
                    now.getTime() - (def.waterDays - 1) * 24 * 60 * 60 * 1000,
                );
                const lastFertilisedTime = new Date(
                    now.getTime() - (def.fertDays - 1) * 24 * 60 * 60 * 1000,
                );

                await addDoc(collection(db, 'Plants'), {
                    Name: def.name,
                    Description: def.description,
                    Alive: true,
                    Created_at: Timestamp.fromDate(now),
                    Days_until_watering: def.waterDays,
                    Days_until_fertilising: def.fertDays,
                    Days_until_repotting: def.repotDays,
                    Last_watered: Timestamp.fromDate(lastWateredTime),
                    Last_fertilised: Timestamp.fromDate(lastFertilisedTime),
                    Last_repotted: Timestamp.fromDate(now),
                    Health: 10,
                    Level: 1,
                    Light_required: def.lightReq,
                    Room_position: def.roomPosition,
                    Species: def.species,
                    householdId: currentHouseholdId,
                    cloudinaryLeafURL: def.cloudinaryLeafURL,
                    cloudinaryFlowerURL: '',
                    tamagotchi: {
                        bodyShape: 'Rund',
                        leafShape: 'Normal',
                        potShape: 'Klassisch',
                        bodyColor: colors.green.success300,
                        potColor: colors.error.brown,
                    },
                });
            });

            await Promise.all(batchPromises);
            Alert.alert(
                'Erfolg',
                `${missingDefaults.length} Playtest-Pflanzen wurden erfolgreich erstellt!`,
            );
        } catch (error) {
            console.error('Error creating playtest plants:', error);
            Alert.alert(
                'Fehler',
                'Beim Erstellen der Pflanzen ist ein Fehler aufgetreten.',
            );
        } finally {
            setIsActionLoading(false);
        }
    };

    // 4. Reset single plant
    const handleResetSingle = async (plant: Plant) => {
        setActionText(`Setze ${plant.Name} zurück...`);
        setIsActionLoading(true);
        try {
            const plantRef = doc(db, 'Plants', plant.id);
            const now = new Date();

            // water fällig in 1 Tag -> last watered = now - (Days_until_watering - 1) Tage
            const lastWateredTime = new Date(
                now.getTime() -
                    (plant.Days_until_watering - 1) * 24 * 60 * 60 * 1000,
            );

            // fertilise fällig in 1 Tag -> last fertilised = now - (Days_until_fertilising - 1) Tage
            const lastFertilisedTime = new Date(
                now.getTime() -
                    (plant.Days_until_fertilising - 1) * 24 * 60 * 60 * 1000,
            );

            await updateDoc(plantRef, {
                Last_watered: Timestamp.fromDate(lastWateredTime),
                Last_fertilised: Timestamp.fromDate(lastFertilisedTime),
                Last_repotted: Timestamp.fromDate(now),
                Alive: true,
                Health: 10,
            });
        } catch (error) {
            console.error('Error resetting plant:', error);
            Alert.alert(
                'Fehler',
                `Konnte die Pflanze ${plant.Name} nicht zurücksetzen.`,
            );
        } finally {
            setIsActionLoading(false);
        }
    };

    // 5. Reset all 8 plants
    const handleResetAll = async () => {
        if (playtestPlants.length === 0) {
            Alert.alert(
                'Info',
                'Keine Playtest-Pflanzen zum Zurücksetzen vorhanden.',
            );
            return;
        }

        setActionText('Alle Playtest-Pflanzen werden zurückgesetzt...');
        setIsActionLoading(true);
        try {
            const batchPromises = playtestPlants.map(async (plant) => {
                const plantRef = doc(db, 'Plants', plant.id);
                const now = new Date();

                const lastWateredTime = new Date(
                    now.getTime() -
                        (plant.Days_until_watering - 1) * 24 * 60 * 60 * 1000,
                );
                const lastFertilisedTime = new Date(
                    now.getTime() -
                        (plant.Days_until_fertilising - 1) * 24 * 60 * 60 * 1000,
                );

                await updateDoc(plantRef, {
                    Last_watered: Timestamp.fromDate(lastWateredTime),
                    Last_fertilised: Timestamp.fromDate(lastFertilisedTime),
                    Last_repotted: Timestamp.fromDate(now),
                    Alive: true,
                    Health: 10,
                });
            });

            await Promise.all(batchPromises);
            Alert.alert(
                'Erfolg',
                'Alle Playtest-Pflanzen wurden erfolgreich zurückgesetzt!',
            );
        } catch (error) {
            console.error('Error resetting all plants:', error);
            Alert.alert(
                'Fehler',
                'Beim Zurücksetzen der Pflanzen ist ein Fehler aufgetreten.',
            );
        } finally {
            setIsActionLoading(false);
        }
    };

    // Rendering single row
    const renderPlantItem = ({ item }: { item: Plant }) => {
        const daysSinceWatering = getDaysSince(item.Last_watered);
        const daysSinceFertilising = getDaysSince(item.Last_fertilised);

        const isWaterOk =
            item.Days_until_watering - daysSinceWatering > 1;
        const isFertilizeOk =
            item.Days_until_fertilising - daysSinceFertilising > 1;

        return (
            <View style={styles.plantCard}>
                <View style={styles.plantInfo}>
                    <Text style={styles.plantName}>{item.Name}</Text>
                    <Text style={styles.plantSpecies}>{item.Species}</Text>

                    <View style={styles.statusRow}>
                        <View style={styles.indicatorContainer}>
                            <Icons.droplet.Lib
                                name={Icons.droplet.name}
                                size={14}
                                color={isWaterOk ? colors.green.success700 : colors.error.red}
                                style={{ marginRight: 4 }}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    isWaterOk ? styles.statusOk : styles.statusAlert,
                                ]}
                            >
                                {isWaterOk ? '✓ Gießen: OK' : '✗ Gießen fällig'}
                            </Text>
                        </View>

                        <View style={[styles.indicatorContainer, { marginLeft: 16 }]}>
                            <Icons.apple.Lib
                                name={Icons.apple.name}
                                size={14}
                                color={isFertilizeOk ? colors.green.success700 : colors.error.red}
                                style={{ marginRight: 4 }}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    isFertilizeOk ? styles.statusOk : styles.statusAlert,
                                ]}
                            >
                                {isFertilizeOk ? '✓ Düngen: OK' : '✗ Düngen fällig'}
                            </Text>
                        </View>
                    </View>
                </View>

                <Pressable
                    style={styles.resetButton}
                    onPress={() => handleResetSingle(item)}
                >
                    <Text style={styles.resetButtonText}>Reset</Text>
                </Pressable>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.green.success700} />
            </View>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <Modal transparent={true} animationType="fade" visible={isActionLoading}>
                <APILoadingIndicator text={actionText} />
            </Modal>

            <View style={[styles.headerContainer, { paddingTop: 10 }]}>
                <Text style={styles.mainTitle}>Playtest-Manager</Text>
                <Text style={styles.subtitle}>
                    Zustandsverwaltung der 8 Playtest-Pflanzen.
                </Text>

                {playtestPlants.length > 0 && (
                    <Pressable style={styles.globalResetButton} onPress={handleResetAll}>
                        <Text style={styles.globalResetButtonText}>
                            Alle 8 Pflanzen auf Standardwerte setzen
                        </Text>
                    </Pressable>
                )}
            </View>

            {playtestPlants.length < 8 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                        Es wurden {playtestPlants.length} von 8 Playtest-Pflanzen in diesem
                        Haushalt gefunden.
                    </Text>
                    <Pressable
                        style={styles.initializeButton}
                        onPress={handleInitialize}
                    >
                        <Text style={styles.initializeButtonText}>
                            Playtest-Pflanzen erstellen / ergänzen
                        </Text>
                    </Pressable>
                </View>
            ) : null}

            <FlatList
                data={playtestPlants}
                keyExtractor={(item) => item.id}
                renderItem={renderPlantItem}
                contentContainerStyle={[
                    styles.listContainer,
                    { paddingBottom: insets.bottom + 80 },
                ]}
                ListEmptyComponent={
                    <View style={styles.emptyList}>
                        <Text style={styles.emptyListText}>
                            Keine Playtest-Pflanzen vorhanden. Tippe oben auf "Playtest-Pflanzen
                            erstellen", um sie anzulegen.
                        </Text>
                    </View>
                }
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.background,
    },
    headerContainer: {
        paddingHorizontal: 20,
        paddingBottom: 15,
        backgroundColor: colors.background.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.text.gray,
    },
    mainTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.text.main,
        lineHeight: 34,
    },
    subtitle: {
        fontSize: 14,
        color: colors.text.secondary,
        marginTop: 4,
        lineHeight: 18,
    },
    globalResetButton: {
        backgroundColor: colors.green.success700,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    globalResetButtonText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 15,
    },
    emptyContainer: {
        backgroundColor: colors.orange.orange,
        borderRadius: 16,
        padding: 16,
        margin: 20,
        alignItems: 'center',
    },
    emptyText: {
        color: colors.text.main,
        fontWeight: '600',
        textAlign: 'center',
        fontSize: 14,
        marginBottom: 12,
    },
    initializeButton: {
        backgroundColor: colors.green.success700,
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    initializeButtonText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 14,
    },
    listContainer: {
        padding: 20,
        paddingTop: 10,
        gap: 12,
    },
    plantCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 16,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 1,
    },
    plantInfo: {
        flex: 1,
        marginRight: 12,
    },
    plantName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    plantSpecies: {
        fontSize: 13,
        color: colors.text.secondary,
        fontStyle: 'italic',
        marginTop: 2,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    indicatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    statusOk: {
        color: colors.green.success700,
    },
    statusAlert: {
        color: colors.error.red,
    },
    resetButton: {
        backgroundColor: colors.green.lightGreen,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 70,
    },
    resetButtonText: {
        color: colors.green.success700,
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyList: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyListText: {
        color: colors.text.secondary,
        textAlign: 'center',
        lineHeight: 20,
    },
});
