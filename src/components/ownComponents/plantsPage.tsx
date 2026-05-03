import {
    collection,
    getFirestore,
    onSnapshot,
    query,
    where,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Plant {
    id: string;
    name: string;
    houseID: string;
    roomID: string;
}

interface House {
    id: string;
    rooms: string[];
}

interface HouseProps {
    houseID?: string;
}

export default function Plantspage({ houseID: initialHouseID }: HouseProps) {
    const [inputHouseID, setInputHouseID] = useState<string>(
        initialHouseID || '',
    );
    const [activeHouseID, setActiveHouseID] = useState<string>(
        initialHouseID || '',
    );
    const [plants, setPlants] = useState<Plant[]>([]);
    const [houses, setHouses] = useState<House[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<string>('Alle');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
        if (!activeHouseID) {
            setPlants([]);
            return;
        }

        setIsLoading(true);
        setError(null);
        const db = getFirestore();
        const plantsQuery = query(
            collection(db, 'statemachine-test'),
            where('houseID', '==', activeHouseID),
        );

        const unsubscribe = onSnapshot(
            plantsQuery,
            (snapshot) => {
                const fetchedPlants: Plant[] = [];
                snapshot.forEach((doc) => {
                    const data = doc.data();
                    fetchedPlants.push({
                        id: doc.id,
                        name: data.name || data.Name || 'Unbenannt',
                        houseID: data.houseID,
                        roomID: data.roomID,
                    });
                });
                setPlants(fetchedPlants);
                setIsLoading(false);
            },
            (err) => {
                console.error('Firestore Error:', err);
                setError(err.message);
                setIsLoading(false);
            },
        );

        return () => unsubscribe();
    }, [activeHouseID]);

    useEffect(() => {
        if (!activeHouseID) {
            setPlants([]);
            return;
        }

        setIsLoading(true);
        setError(null);
        const db = getFirestore();
        const houseQuery = query(collection(db, 'houses'));

        const unsubscribe = onSnapshot(
            houseQuery,
            (snapshot) => {
                const fetchedHouses: House[] = [];
                snapshot.forEach((doc) => {
                    const data = doc.data();
                    fetchedHouses.push({
                        id: doc.id,
                        rooms: data.rooms || [],
                    });
                });
                setHouses(fetchedHouses);
                setIsLoading(false);
            },
            (err) => {
                console.error('Firestore Error:', err);
                setError(err.message);
                setIsLoading(false);
            },
        );

        return () => unsubscribe();
    }, [activeHouseID]);

    const handleSearch = () => {
        if (inputHouseID.trim()) {
            setActiveHouseID(inputHouseID.trim());
        }
    };

    const activeHouse = houses.find((h) => h.id === activeHouseID);
    const dynamicRooms = ['Alle', ...(activeHouse?.rooms || [])];

    const filteredPlants =
        selectedRoom === 'Alle'
            ? plants
            : plants.filter(
                  (p) => p.roomID?.toLowerCase() === selectedRoom.toLowerCase(),
              );

    return (
        <View style={styles.container}>
            <View style={styles.searchSection}>
                <TextInput
                    style={styles.input}
                    placeholder="houseID eingeben..."
                    value={inputHouseID}
                    onChangeText={setInputHouseID}
                />
                <TouchableOpacity
                    style={styles.searchButton}
                    onPress={handleSearch}
                >
                    <Text style={styles.searchButtonText}>Suchen</Text>
                </TouchableOpacity>
            </View>

            {activeHouseID ? (
                <View style={styles.filterSection}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.roomsScroll}
                    >
                        {dynamicRooms.map((room) => (
                            <TouchableOpacity
                                key={room}
                                style={[
                                    styles.roomButton,
                                    selectedRoom === room &&
                                        styles.roomButtonActive,
                                ]}
                                onPress={() => setSelectedRoom(room)}
                            >
                                <Text
                                    style={[
                                        styles.roomButtonText,
                                        selectedRoom === room &&
                                            styles.roomButtonTextActive,
                                    ]}
                                >
                                    {room}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            ) : null}

            {isLoading && (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#7FB069" />
                </View>
            )}

            {error && (
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {!isLoading && !error && activeHouseID && plants.length === 0 && (
                <View style={styles.centerContainer}>
                    <Text>Keine Pflanzen für diese houseID gefunden.</Text>
                </View>
            )}

            {!isLoading && !error && plants.length > 0 && (
                <ScrollView style={styles.plantsList}>
                    {filteredPlants.length > 0 ? (
                        filteredPlants.map((plant) => (
                            <View key={plant.id} style={styles.plantCard}>
                                <Text style={styles.plantName}>
                                    {plant.name}
                                </Text>
                                <Text style={styles.plantDetail}>
                                    Room: {plant.roomID}
                                </Text>
                                <Text style={styles.plantDetail}>
                                    House: {plant.houseID}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <View style={styles.centerContainer}>
                            <Text>Keine Pflanzen in diesem Raum.</Text>
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    searchSection: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 40,
        marginRight: 8,
    },
    searchButton: {
        backgroundColor: '#7FB069',
        justifyContent: 'center',
        paddingHorizontal: 16,
        borderRadius: 8,
        height: 40,
    },
    searchButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    filterSection: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    roomsScroll: {
        flexDirection: 'row',
        padding: 12,
    },
    roomButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#e0e0e0',
        marginRight: 8,
    },
    roomButtonActive: {
        backgroundColor: '#7FB069',
    },
    roomButtonText: {
        color: '#333',
    },
    roomButtonTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    centerContainer: {
        padding: 20,
        alignItems: 'center',
    },
    errorText: {
        color: 'red',
    },
    plantsList: {
        flex: 1,
        padding: 16,
    },
    plantCard: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    plantName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    plantDetail: {
        color: '#666',
        fontSize: 14,
    },
});
