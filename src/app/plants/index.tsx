import {
    collection,
    doc,
    getDocs,
    getFirestore,
    onSnapshot,
    query,
    setDoc,
    where,
} from '@react-native-firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { PlantFilterDrawer } from '../../components/ownComponents/plants/plantDrawer';
import PlantListEntry from '../../components/ownComponents/plants/plantListEntry';
import SearchBarPlants from '../../components/ownComponents/searchBarPlants';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import {
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger,
} from '../../components/ui/select';

import { router } from 'expo-router';
import { Spinner } from '../../components/ui/spinner';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';
import { Plant } from '../../database/types/Plants';
import { updateHealth } from '../../utils/health';

import { HouseholdService } from '../../services/households/householdService';
import { NotificationService } from '../../services/notifications/notificationService';

export default function PlantsScreen() {
    // const params = useLocalSearchParams<{ plantId: string }>();
    // const handled = useRef<string | null>(null);

    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [allPlants, setAllPlants] = useState<Plant[]>([]); // jeder filter kriegt eigenen state
    const [searchText, setSearchText] = useState('');

    const [showFilterDrawer, setShowFilterDrawer] = useState(false);
    const [filterAlive, setFilterAlive] = useState<'alive' | 'dead' | null>(
        null,
    );
    const [filterDaysUntilWatering, setFilterDaysUntilWatering] = useState<
        number | null
    >(null);

    const [filterDaysUntilFertilizing, setFilterDaysUntilFertilizing] =
        useState<number | null>(null);

    const [currentHousehold, setCurrentHousehold] = useState<{
        householdId: string;
        name: string;
    } | null>(null);
    const [userHouseholds, setUserHouseholds] = useState<
        { householdId: string; name: string }[]
    >([]);
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);

    const [plantsUpdated, setPlantsUpdated] = useState<boolean>(false);

    const db = getFirestore();
    const { user } = useAuth();

    const handleHouseholdChange = async (selectedHouseholdId: string) => {
        const selectedHousehold = userHouseholds.find(
            (h) => h.householdId === selectedHouseholdId,
        );
        if (selectedHousehold) {
            await HouseholdService.saveHouseholdLocally(
                selectedHousehold.householdId,
                selectedHousehold.name,
            );
            setCurrentHousehold(selectedHousehold);
        }
        await setDoc(
            doc(db, 'users', user?.uid),
            {
                currentHousehold: selectedHousehold?.householdId,
            },
            { merge: true },
        );
    };

    // useFocusEffect(
    //     useCallback(() => {
    //         if (params.plantId) {
    //             handled.current = params.plantId;   // back from details won't re-trigger
    //             router.push({
    //                 pathname: '/plants/plantDetails',
    //                 params: { plantId: params.plantId },
    //             });
    //         }
    //     }, [params.plantId]),
    // );

    useEffect(() => {
        if (!currentHousehold?.householdId) {
            setAllPlants([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const colRef = collection(db, 'Plants');

        const q = query(
            colRef,
            where('householdId', '==', currentHousehold.householdId),
        );

        const unsubscribe = onSnapshot(
            q,
            async (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Plant[];

                setAllPlants(docs);
                NotificationService.syncPlantNotifications(docs);
                setLoading(false);
            },
            (error) => {
                console.error('Error fetching real-time updates: ', error);
                setLoading(false);
            },
        );

        return () => unsubscribe();
    }, [db, currentHousehold?.householdId]);

    useEffect(() => {
        if (!user?.uid) return;

        const unsubscribe = onSnapshot(
            doc(db, 'users', user.uid),
            async (snapshot) => {
                if (!snapshot.exists) return;

                const data = snapshot.data();
                const householdIds: string[] = data?.households || [];
                const currentId: string = data?.currentHousehold;

                const fetchedHouseholds = await Promise.all(
                    // hier noch mal call für picker
                    householdIds.map(async (id) => {
                        try {
                            const q = query(
                                collection(db, 'houses'),
                                where('household_id', '==', id),
                            );
                            const qSnapshot = await getDocs(q);
                            if (!qSnapshot.empty) {
                                return {
                                    householdId: id,
                                    name:
                                        qSnapshot.docs[0].data()
                                            .household_name ||
                                        'Unbenannter Haushalt',
                                };
                            }
                        } catch (error) {
                            console.error(
                                'Fehler beim Laden des Haushalts:',
                                id,
                                error,
                            );
                        }
                        return null;
                    }),
                );

                const validHouseholds = fetchedHouseholds.filter(
                    (h): h is { householdId: string; name: string } =>
                        h !== null,
                );

                setUserHouseholds(validHouseholds);
                setCurrentHousehold(
                    validHouseholds.find((h) => h.householdId === currentId) ||
                        null,
                );
            },
            (error) => {
                console.error('Error fetching user updates: ', error);
                setUserHouseholds([]);
                setCurrentHousehold(null);
            },
        );

        return () => unsubscribe();
    }, [user?.uid, db]);

    useEffect(() => {
        if (!plantsUpdated && allPlants.length > 1) {
            updatePlants();
        }
    }, [allPlants]);

    const filteredPlants = useMemo(() => {
        let result = allPlants;

        // textfilter
        if (searchText.trim() !== '') {
            const lower = searchText.toLowerCase();
            result = result.filter((plant) =>
                plant.nickName?.toLowerCase().includes(lower),
            );
        }

        // alive fitler
        if (filterAlive === 'alive') {
            result = result.filter((plant) => plant.Alive === true);
        } else if (filterAlive === 'dead') {
            result = result.filter((plant) => plant.Alive === false);
        }

        if (filterDaysUntilWatering !== null) {
            result = result.filter(
                (plant) => plant.Days_until_watering <= filterDaysUntilWatering,
            );
        }

        if (filterDaysUntilFertilizing !== null) {
            result = result.filter(
                (plant) =>
                    plant.Days_until_fertilising <= filterDaysUntilFertilizing,
            );
        }

        // hier weitere filter einfügen :)

        return result;
    }, [
        allPlants,
        searchText,
        filterAlive,
        filterDaysUntilWatering,
        filterDaysUntilFertilizing,
    ]);

    // update Plants (z.B. Health)
    async function updatePlants() {
        if (allPlants) {
            for (const plant of allPlants) {
                try {
                    await updateHealth(plant);
                } catch (error) {
                    console.error(
                        `Error while updating Health for Plant ${plant.nickName} (${plant.id})`,
                    );
                }
            }

            setPlantsUpdated(true);
        }
    }

    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    return (
        <ThemedView
            style={{
                flex: 1,
                backgroundColor: colors.background.background,
            }}
        >
            {/* Header*/}
            <View style={[styles.headerWrapper, { paddingTop: 8 }]}>
                <View style={styles.searchRow}>
                    <View style={styles.searchbar}>
                        <SearchBarPlants onSearchTextChange={setSearchText} />
                    </View>

                    <Pressable
                        style={[styles.filterButton]}
                        onPress={() => setShowFilterDrawer(true)}
                    >
                        <Icons.filter.Lib
                            name={Icons.filter.name}
                            size={24}
                            color={colors.green.success700}
                        />
                    </Pressable>
                </View>

                {/* Haushalts-Auswahl*/}
                <View style={styles.actionRow}>
                    {userHouseholds.length > 1 ? (
                        <View style={styles.gluestackSelectWrapper}>
                            <Select
                                selectedValue={currentHousehold?.householdId}
                                onValueChange={handleHouseholdChange}
                            >
                                <SelectTrigger
                                    variant="outline"
                                    size="lg"
                                    style={styles.selectTrigger}
                                >
                                    <Icons.home.Lib
                                        name="home"
                                        size={16}
                                        color={colors.green.success700}
                                    />
                                    <SelectInput
                                        placeholder="Auswählen"
                                        value={currentHousehold?.name}
                                        style={styles.selectInputText}
                                    />
                                    <Icons.triangle.Lib
                                        name={Icons.triangle.name}
                                        size={24}
                                        color={colors.green.success700}
                                    />
                                </SelectTrigger>
                                <SelectPortal>
                                    <SelectBackdrop />
                                    <SelectContent>
                                        <SelectDragIndicatorWrapper>
                                            <SelectDragIndicator />
                                        </SelectDragIndicatorWrapper>
                                        {userHouseholds.map((household) => (
                                            <SelectItem
                                                key={household.householdId}
                                                label={household.name}
                                                value={household.householdId}
                                            />
                                        ))}
                                    </SelectContent>
                                </SelectPortal>
                            </Select>
                        </View>
                    ) : (
                        <View style={styles.singleHouseholdWrapper}>
                            <View style={styles.singleHouseholdBadge}>
                                <Icons.home.Lib
                                    name="home"
                                    size={16}
                                    color={colors.green.success700}
                                />
                                <ThemedText
                                    style={styles.singleHouseholdText}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {currentHousehold?.name || 'Kein Haushalt'}
                                </ThemedText>
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.addPlantButton}
                        onPress={() => router.navigate('/camera')}
                    >
                        <Icons.plusCircle.Lib
                            name={Icons.plusCircle.name}
                            size={18}
                            color={colors.green.success300}
                        />
                        <Text style={styles.addPlantButtonText}>
                            Pflanze hinzufügen
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{
                    paddingBottom: insets.bottom + 80,
                    flexGrow: 1,
                }}
                data={filteredPlants}
                keyExtractor={(plant) => plant.id}
                renderItem={({ item }) => (
                    <>
                        <PlantListEntry plant={item} />
                    </>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <ThemedText>Keine Pflanze gefunden </ThemedText>
                        <Icons.sad.Lib
                            name={Icons.sad.name}
                            size={40}
                            color={colors.green.success300}
                        />
                    </View>
                }
            />

            {/* Filter liegen jetzt in plantDrawer damits übersichtlicher ist :)*/}
            <PlantFilterDrawer
                isOpen={showFilterDrawer} // isOpen steuert ob drawer sichtbar ist
                onClose={() => setShowFilterDrawer(false)} // wird aufgerugen wenn drawer geschlossen wird durch den Button oder außerhalb klicken
                filterAlive={filterAlive}
                setFilterAlive={setFilterAlive}
                filterDaysUntilWatering={filterDaysUntilWatering}
                setFilterDaysUntilWatering={setFilterDaysUntilWatering}
                filterDaysUntilFertilizing={filterDaysUntilFertilizing}
                setFilterDaysUntilFertilizing={setFilterDaysUntilFertilizing}
            />

            <HouseholdModal
                isVisible={showHouseholdModal}
                onClose={() => {
                    setShowHouseholdModal(false);
                }}
                userId={user?.uid || 'unknown_user'}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    headerWrapper: {
        backgroundColor: colors.background.background,
        paddingBottom: 8,
    },

    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 0,
        marginBottom: 8,
    },
    searchbar: {
        flex: 1,
        paddingRight: 4,
    },

    filterButton: {
        backgroundColor: colors.background.white,
        width: 48,
        height: 48,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.green.detailA,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        elevation: 2,
        shadowColor: colors.green.success300,
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },

    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        gap: 12,
        marginTop: 4,
        marginBottom: 8,
    },
    gluestackSelectWrapper: {
        flex: 1,
        maxWidth: '48%',
    },
    singleHouseholdWrapper: {
        flex: 1,
        maxWidth: '48%',
        justifyContent: 'center',
    },
    selectTrigger: {
        height: 36,
        backgroundColor: colors.background.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        paddingHorizontal: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    selectInputText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: colors.green.success700,
        textAlign: 'left',
    },

    householdName: {
        fontSize: 14,
        color: colors.text.main,
        fontWeight: 'bold',
    },
    addPlantButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        paddingHorizontal: 12,
        height: 36,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        gap: 6,
    },
    addPlantButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.green.success700,
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 15,
        color: colors.text.secondary,
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
        gap: 10,
    },
    singleHouseholdBadge: {
        height: 36,
        backgroundColor: colors.background.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        paddingHorizontal: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 8,
    },
    singleHouseholdText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: colors.green.success700,
        textAlign: 'left',
    },
});
