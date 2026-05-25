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
import { Picker } from '@react-native-picker/picker';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { PlantFilter } from '../../components/ownComponents/plants/plantFilter';
import PlantListEntry from '../../components/ownComponents/plants/plantListEntry';
import SearchBarPlants from '../../components/ownComponents/searchBarPlants';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Spinner } from '../../components/ui/spinner';
import { colors } from '../../constants/colors';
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
            (snapshot) => {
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
                loadedHouseholdsWithNames = fetchedHouseholds.filter(
                    (h) => h !== null,
                ) as { householdId: string; name: string }[];
                setUserHouseholds(loadedHouseholdsWithNames);
                // Optional: Speichere normalisierte Liste zurück
                await AsyncStorage.setItem(
                    '@userHouseholds',
                    JSON.stringify(loadedHouseholdsWithNames),
                );
            } else {
                setUserHouseholds([]);
            }

            if (current) {
                let parsedCurrent = null;
                try {
                    parsedCurrent = JSON.parse(current);
                } catch {
                    // Es ist ein unformattierter String (nur die ID)
                    const currentId = current;
                    parsedCurrent = loadedHouseholdsWithNames.find(
                        (h) => h.householdId === currentId,
                    );
                    if (!parsedCurrent) {
                        parsedCurrent = {
                            householdId: currentId,
                            name: 'Unbenannter Haushalt',
                        };
                    }
                }
                setCurrentHousehold(parsedCurrent);
                await AsyncStorage.setItem(
                    '@currentHousehold',
                    JSON.stringify(parsedCurrent),
                );
            }
        } catch (error) {
            console.error('Fehler beim Laden der Haushalte:', error);
            setUserHouseholds([]);
            setCurrentHousehold(null);
        }
    //}, [user]);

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

        // hier weitere filter einfügen :)

        return result;
    }, [allPlants, searchText, filterAlive, filterDaysUntilWatering]);

    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    return (
        <ThemedView
            style={{ flex: 1, backgroundColor: colors.background.background }}
        >
            <View>
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                    }}
                >
                    <ThemedText style={styles.text}>Mein Garten</ThemedText>
                    {userHouseholds.length > 1 ? (
                        <Picker
                            selectedValue={currentHousehold?.householdId}
                            onValueChange={handleHouseholdChange}
                            style={(styles.householdPicker, { flex: 1 })}
                            dropdownIconColor={colors.text.main}
                        >
                            {userHouseholds.map((household) => (
                                <Picker.Item
                                    key={household.householdId}
                                    label={household.name}
                                    value={household.householdId}
                                />
                            ))}
                        </Picker>
                    ) : (
                        <ThemedText
                            style={styles.householdName}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {currentHousehold?.name}
                        </ThemedText>
                    )}
                    <TouchableOpacity
                        onPress={() => setShowHouseholdModal(true)}
                        style={[styles.plusButton, { marginRight: 10 }]}
                    >
                        <Text style={styles.plusButtonText}>+</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.searchbar}>
                    <SearchBarPlants onSearchTextChange={setSearchText} />
                </View>
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ columnGap: 10 }}
                    style={styles.scrollView}
                >
                    <PlantFilter
                        title="Alive"
                        isActive={filterAlive === 'alive'}
                        onToggle={() =>
                            setFilterAlive((prev) =>
                                prev === 'alive' ? null : 'alive',
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="Graveyard 🪦"
                        isActive={filterAlive === 'dead'}
                        onToggle={() =>
                            setFilterAlive((prev) =>
                                prev === 'dead' ? null : 'dead',
                            )
                        }
                    />
                    <PlantFilter
                        title="Water in 1 days  "
                        isActive={filterDaysUntilWatering === 1}
                        onToggle={() =>
                            setFilterDaysUntilWatering((prev) =>
                                prev === 1 ? null : 1,
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 14 days  "
                        isActive={filterDaysUntilWatering === 14}
                        onToggle={() =>
                            setFilterDaysUntilWatering((prev) =>
                                prev === 14 ? null : 14,
                            )
                        }
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 21 days  "
                        isActive={filterDaysUntilWatering === 21}
                        onToggle={() =>
                            setFilterDaysUntilWatering((prev) =>
                                prev === 21 ? null : 21,
                            )
                        }
                    ></PlantFilter>
                </ScrollView>
            </View>

            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 20 }}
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
    plusButton: {
        backgroundColor: '#0a5800',
        width: 26,
        height: 26,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    plusButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    container: {
        backgroundColor: colors.background.white,
        borderRadius: 8,
    },
    text: {
        height: 60,
        color: colors.text.main,
        fontSize: 30,
        paddingInline: 20,
        paddingBlock: 15,
    },
    searchbar: {
        paddingInline: 15,
    },
    scrollView: {
        paddingInline: 15,
        paddingTop: 20,
        paddingBottom: 20,
    },
    householdPicker: {
        width: 10,
        height: 40,
        marginRight: 10,
    },
    householdName: {
        fontSize: 20,
        color: colors.text.main,
        marginRight: 10,
        maxWidth: 150,
    },
});
