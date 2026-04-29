import {
    collection,
    getFirestore,
    onSnapshot,
} from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import PlantListEntry from '../../../components/plant-tab/plantListEntry';
import { ThemedText } from '../../../components/themed-text';
import { ThemedView } from '../../../components/themed-view';
import { Spinner } from '../../../components/ui/spinner';
import { Plant } from '../../../types/Plant';

export default function PlantsScreen() {
    const [loading, setLoading] = useState(true);
    const [plants, setPlants] = useState<Plant[]>([]);

    const db = getFirestore();

    // fetching Plants collection
    useEffect(() => {
        const colRef = collection(db, 'Plants');

        const unsubscribe = onSnapshot(
            colRef,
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
            },
        );

        return () => unsubscribe();
    }, [db]);

    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    console.log('Current Plants: ', plants.length);

    return (
        <ThemedView style={styles.container}>
            <ThemedText style={styles.text}>Plants List</ThemedText>
            <FlatList
                //style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 20 }}
                data={plants}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <>
                        <PlantListEntry plant={item} />
                    </>
                )}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#25292e',
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: '#fff',
    },
});
