import {
    collection,
    documentId,
    getFirestore,
    onSnapshot,
    query,
    where,
} from '@react-native-firebase/firestore';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ThemedText } from '../../../components/themed-text';
import { Card } from '../../../components/ui/card';
import { Heading } from '../../../components/ui/heading';
import { Spinner } from '../../../components/ui/spinner';
import { Text } from '../../../components/ui/text';
import { Plant } from '../../../types/Plant';

// interface PlantScreenProp {
//     plantId: number,
// }

export default function PlantScreen() {
    const params = useLocalSearchParams<{ plantId: string }>();

    const [plant, setPlant] = useState<Plant>();
    const [loading, setLoading] = useState(true);

    const db = getFirestore();

    useEffect(() => {
        const colRef = collection(db, 'Plants');

        const q = query(colRef, where(documentId(), '==', params.plantId));

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const plants = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Plant[];

                setPlant(plants[0]);
                setLoading(false);
            },
            (error) => {
                console.error('Error fetching real-time updates: ', error);
            },
        );

        return () => unsubscribe();
    }, [db, params.plantId]);

    // loading
    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    // failed to load
    if (!plant) {
        return <ThemedText>Could not find your plant :/</ThemedText>;
    }

    return (
        <Card size="md" variant="elevated" className="m-3" style={styles.card}>
            <Heading size="md" className="mb-1">
                {plant.Name}
            </Heading>
            <Text style={styles.text} size="sm">
                Species: {plant.Species}
            </Text>
            <Text style={styles.text} size="sm">
                Watering in: {plant.Days_until_watering} Days
            </Text>
            <Text style={styles.text} size="sm">
                Level: {plant.Level}
            </Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#25292e',
        margin: 8,
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: '#fff',
    },
});
