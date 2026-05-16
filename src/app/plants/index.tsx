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
import { useFocusEffect } from 'expo-router'; // wichtig für Bugfix! Ln 197
import { useCallback, useEffect, useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { PlantFilter } from '../../components/global/plants/plantFilter';
import PlantListEntry from '../../components/global/plants/plantListEntry';
import SearchBarPlants from '../../components/global/searchBarPlants';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Spinner } from '../../components/ui/spinner';
import { colors } from '../../constants/colors';
import { useAuth } from '../../context/auth-context';
import { Plant } from '../../database/types/Plants';

export default function PlantsScreen() {
    const [loading, setLoading] = useState(false);
    const [plants, setPlants] = useState<Plant[]>([]);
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
                JSON.stringify(selectedHousehold),
            );
            setCurrentHousehold(selectedHousehold);
        }

        await setDoc(
            // currentHousehold nach Picker in firestore aktualisiert
            doc(db, 'users', user?.uid),
            {
                currentHousehold: selectedHousehold?.householdId,
            },
            { merge: true },
        );
    };

    useEffect(() => {
        if (!currentHousehold?.householdId) {
            setPlants([]);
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

                setPlants(docs);
                setLoading(false);
            },
            (error) => {
                console.error('Error fetching real-time updates: ', error);
                setLoading(false);
            },
        );

        return () => unsubscribe();
    }, [db, currentHousehold?.householdId]);

    const loadHouseholds = useCallback(async () => {
        try {
            const households = await AsyncStorage.getItem('@userHouseholds');
            const current = await AsyncStorage.getItem('@currentHousehold');
            const db = getFirestore();

            let loadedHouseholdsWithNames: {
                householdId: string;
                name: string;
            }[] = [];
            if (households) {
                const householdObjects = JSON.parse(households);
                const householdIds = householdObjects
                    .map((h: any) =>
                        typeof h === 'string' ? h : h.householdId,
                    )
                    .filter((id: string) => id && typeof id === 'string');
                const fetchedHouseholds = await Promise.all(
                    householdIds.map(async (id: string) => {
                        try {
                            const q = query(
                                collection(db, 'houses'),
                                where('household_id', '==', id),
                            );
                            const querySnapshot = await getDocs(q);
                            if (!querySnapshot.empty) {
                                const householdDoc = querySnapshot.docs[0];
                                const data = householdDoc.data();
                                if (data?.members?.includes(user?.uid)) {
                                    return {
                                        householdId: id,
                                        name:
                                            data?.household_name ||
                                            'Unbenannter Haushalt',
                                    };
                                }
                            }
                            return null;
                        } catch (error) {
                            console.error(
                                'Fehler beim Laden des Haushalts:',
                                id,
                                error,
                            );
                            return null;
                        }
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
    }, [user]);

    useFocusEffect(
        // statt useEffect, lädt jedes mal beim navigieren der Komponente, statt ein mal bei App-Start
        useCallback(() => {
            loadHouseholds();
        }, [loadHouseholds]),
    );

    function handleSearchBarResult(data: Plant[]) {
        setPlants(data);
    }

    function handleFilterResult(data: Plant[]) {
        console.log(data[0]?.Name);
        setPlants(data);
    }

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
                    <SearchBarPlants
                        returnQueryResult={handleSearchBarResult}
                    />
                </View>
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ columnGap: 10 }}
                    style={styles.scrollView}
                >
                    <PlantFilter
                        title="Alive"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        attribute="Alive"
                        value={true}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        attribute="Days_until_watering"
                        value={7}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        attribute="Days_until_watering"
                        value={7}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        attribute="Days_until_watering"
                        value={7}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                </ScrollView>
            </View>

            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 20 }}
                data={plants}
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
                    loadHouseholds();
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
        width: 150,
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
