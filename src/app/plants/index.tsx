import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Doc } from 'typesaurus';
import PlantListEntry from '../../components/global/plantListEntry';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Spinner } from '../../components/ui/spinner';
import { db, Plant } from '../../database/schema';

// type PlantDoc = Awaited<ReturnType<typeof db.Plants.all>>[number];

export default function PlantsScreen() {
    const [loading, setLoading] = useState(true);
    const [plants, setPlants] = useState<Doc<Plant>[]>([]);

    useEffect(() => {
        const fetchAllPlants = async () => {
            console.log('Wo is der Pfad hmm wo is er: ', db.Plants.path);
            try {
                const docs = await db.Plants.all();
                console.log('Geladene Pflanzen: ', docs.length);
                setPlants(docs);
            } catch (error) {
                console.error('Fehler beim Laden der Pflanzen:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllPlants();

        // const einePlant = db.Plants.query(($) =>
        //     $.field('Name').eq('Fensterblatt'),
        // ).on((Plants) => {
        //     console.log(Plants[0]?.data.Name);
        //     //=> "Alexander"
        // });
    }, []);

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
                keyExtractor={(item) => item.ref.id}
                renderItem={({ item }) => (
                    <>
                        <PlantListEntry plant={item.data as Plant} />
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
