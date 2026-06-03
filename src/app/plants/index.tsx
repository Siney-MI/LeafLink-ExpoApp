import AsyncStorage from '@react-native-async-storage/async-storage';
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
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { PlantFilter } from '../../components/ownComponents/plants/plantFilter';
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
import { Spinner } from '../../components/ui/spinner';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';
import { Plant } from '../../database/types/Plants';

export default function PlantsScreen() {
    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [allPlants, setAllPlants] = useState<Plant[]>([]); // jeder filter kriegt eigenen state
    const [searchText, setSearchText] = useState('');
    const [filterAlive, setFilterAlive] = useState<'alive' | 'dead' | null>(
        null,
    );
    const [filterDaysUntilWatering, setFilterDaysUntilWatering] = useState<
        number | null
    >(null);

     const [filterDaysUntilFertilizing, setFilterDaysUntilFertilizing] = useState<
        number | null
    >(null);

    const [currentHousehold, setCurrentHousehold] = useState<{
        householdId: string;
        name: string;
    } | null>(null);
    const [userHouseholds, setUserHouseholds] = useState<
        { householdId: string; name: string }[]
    >([]);
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);

    const db = getFirestore();
    const { user } = useAuth();

    const handleHouseholdChange = async (selectedHouseholdId: string) => {
        const selectedHousehold = userHouseholds.find(
            (h) => h.householdId === selectedHouseholdId,
        );
        if (selectedHousehold) {
            await AsyncStorage.setItem(
                '@currentHousehold',
                selectedHousehold.householdId,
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

                await AsyncStorage.setItem(
                    '@userHouseholds',
                    JSON.stringify(householdIds),
                );
                if (currentId) {
                    await AsyncStorage.setItem('@currentHousehold', currentId);
                }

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

    const filteredPlants = useMemo(() => {
        let result = allPlants;

        // textfilter
        if (searchText.trim() !== '') {
            const lower = searchText.toLowerCase();
            result = result.filter((plant) =>
                plant.Name?.toLowerCase().includes(lower),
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
                (plant) => plant.Days_until_fertilising <= filterDaysUntilFertilizing,
            );
        }


        // hier weitere filter einfügen :)

        return result;
    }, [allPlants, searchText, filterAlive, filterDaysUntilWatering, filterDaysUntilFertilizing]);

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
            <View style={styles.headerWrapper}>
                {/* Titel*/}
               {/*  <View style={styles.mainTitleRow}>
                    <ThemedText style={styles.text}>Mein Garten</ThemedText>
                </View> */}
                <View style={styles.mainTitleRow}>
                <View style={styles.searchbar}>
                    <SearchBarPlants onSearchTextChange={setSearchText} />
                </View>

                <Pressable
                style={[styles.fabButton]}
                onPress={() => console.log('Plus gedrückt')} //TODO
                >
                <Icons.plus.Lib 
                    name={Icons.plus.name} 
                    size={26}
                    color={colors.background.white} 
                    />
            </Pressable>
                </View>

            {/* Haushalts-Auswahl*/}
                <View style={styles.householdRow}>
                    <Text style={styles.householdLabel}>Haushalt:</Text>
                    {userHouseholds.length > 1 ? (
                        <View style={styles.gluestackSelectWrapper}>
                            <Select
                                selectedValue={currentHousehold?.householdId}
                                onValueChange={handleHouseholdChange}
                            >
                                <SelectTrigger
                                    variant="outline"
                                    size="md"
                                    style={styles.selectTrigger}
                                >
                                    <SelectInput
                                        placeholder="Auswählen"
                                        value={currentHousehold?.name}
                                        style={styles.selectInputText}
                                    />
                                    <Text style={styles.dropdownArrow}>▼</Text>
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
                        <View style={{ flex: 1, justifyContent: 'center' }}>
                            <ThemedText
                                style={styles.householdName}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {currentHousehold?.name || 'Kein Haushalt'}
                            </ThemedText>
                        </View>
                    )}

                </View>

                
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterScrollContent}
                    style={styles.scrollView}
                >

                    <PlantFilter
                        title="Alle"
                        isActive={filterAlive === null && filterDaysUntilWatering === null && filterDaysUntilFertilizing === null}
                        onToggle={() => {
                        setFilterAlive(null);
                        setFilterDaysUntilWatering(null);
                        }}
                    />

                    <PlantFilter
                        title="Am Leben"
                        isActive={filterAlive === 'alive'}
                        onToggle={() =>
                            setFilterAlive((prev) =>
                                prev === 'alive' ? null : 'alive',
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="Friedhof"
                        isActive={filterAlive === 'dead'}
                        onToggle={() =>
                            setFilterAlive((prev) =>
                                prev === 'dead' ? null : 'dead',
                            )
                        }
                    />
                    <PlantFilter
                        title="Morgen gießen"
                        isActive={filterDaysUntilWatering === 1}
                        onToggle={() =>
                            setFilterDaysUntilWatering((prev) =>
                                prev === 1 ? null : 1,
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="In 7 Tagen gießen"
                        isActive={filterDaysUntilWatering === 7}
                        onToggle={() =>
                            setFilterDaysUntilWatering((prev) =>
                                prev === 7 ? null : 7,
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="Morgen düngen"
                        isActive={filterDaysUntilFertilizing === 1}
                        onToggle={() =>
                            setFilterDaysUntilFertilizing((prev) =>
                                prev === 1 ? null : 11,
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="In 7 Tagen düngen"
                        isActive={filterDaysUntilFertilizing === 7}
                        onToggle={() =>
                            setFilterDaysUntilFertilizing((prev) =>
                                prev === 7 ? null : 7,
                            )
                        }
                    ></PlantFilter>
                </ScrollView>
            </View>

            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
                data={filteredPlants}
                keyExtractor={(plant) => plant.id}
                renderItem={({ item }) => (
                    <>
                        <PlantListEntry plant={item} />
                    </>
                )}
                ListEmptyComponent={
                    <ThemedText>Keine Pflanze gefunden </ThemedText>
                }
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
        paddingTop: 10,
    },
    mainTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginTop: 12,
        marginBottom: 4,
    },
    mainTitleText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.text.main,
    },

    plusButton: {
        backgroundColor: colors.green.success300,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    plusButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 22,
        marginTop: -2,
    },
    container: {
        backgroundColor: colors.background.white,
        borderRadius: 8,
    },
    text: {
        color: colors.text.main,
        fontSize: 30,
        paddingVertical: 4,
        fontWeight: 'bold',
    },
    searchbar: {
        marginTop: 10,
        paddingInline: 15,
    },
    scrollView: {
        marginTop: 4,
        marginBottom: 10,
    },
    filterScrollContent: {
        paddingHorizontal: 16, 
        columnGap: 8,
        alignItems: 'center',
    },
    householdName: {
        fontSize: 16,
        color: colors.text.main,
        fontWeight: 'bold',
    },
    householdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 16,
        gap: 12,
        marginTop: 10,
    },
    householdLabel: {
        fontSize: 15,
        color: colors.text.secondary,
        fontWeight: '500',
    },

    gluestackSelectWrapper: {
        flex: 1,
    },
    selectTrigger: {
        height: 38,
        backgroundColor: colors.background.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.green.detailA || colors.background.white,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectInputText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.green.success700,
        padding: 0,
        height: '100%',
    },
    dropdownArrow: {
        fontSize: 10,
        color: colors.green.success700,
        opacity: 0.6,
        marginLeft: 8,
    },
    fabButton: {
        position: 'absolute',
        right: 16,
        backgroundColor: colors.green.success300,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 6,
    },
});
