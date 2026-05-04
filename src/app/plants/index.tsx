import { collection, getFirestore, onSnapshot } from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import PlantListEntry from '../../components/global/plantListEntry';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Plant } from '../../database/types/Plants';
import { Spinner } from '../../components/ui/spinner';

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
        setLoading(false);
        return () => unsubscribe();
    }, [db]);



    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    return (
        <ThemedView style={{ flex: 1, backgroundColor: '#25292e' }}>
            <ThemedText style={styles.text}>Mein Garten</ThemedText>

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
