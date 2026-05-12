import {
    collection,
    getFirestore,
    onSnapshot,
} from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { PlantFilter } from '../../components/global/plants/plantFilter';
import PlantListEntry from '../../components/global/plants/plantListEntry';
import SearchBarPlants from '../../components/global/searchBarPlants';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Spinner } from '../../components/ui/spinner';
import { colors } from '../../constants/colors';
import { Plant } from '../../database/types/Plants';

export default function PlantsScreen() {
    const [loading, setLoading] = useState(true); //state für loading kreis
    const [plants, setPlants] = useState<Plant[]>([]); // state hält ein Array von Pflanzen --> Diese Pflanzen weren in der Liste / Screen angezeit

    const db = getFirestore();

    // fetching Plants collection
    useEffect(() => {
        const colRef = collection(db, 'Plants'); //Alles aus der Pflanzen Sammlung

        // unsubscribe, um automatische änderungen in der Collection zu bekommen und anzuzeigen
        const unsubscribe = onSnapshot(
            colRef,
            (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({ // in docs sind alle Dokumente der Collection 'Plant'  gespeichert
                    id: doc.id, // die ID muss explizit zugewiesen werden, da das Interface 'Plants' keine "Metadaten" hat, wie es ein doc von Firestore hat
                    ...doc.data(), // alle Daten in doc.data werden der restlichen Feldern des Plant-Interface zugewiesen
                })) as Plant[]; // zu Plant 'casten'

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

    function handleSearchBarResult(data: Plant[]) {
        // console.log(data[0]?.Name)
        setPlants(data);
    }

    function handleFilterResult(data: Plant[]) {
        //console.log(data[0]?.Name);
        setPlants(data);
    }

    // return spinner if loading is true
    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    return (
        <ThemedView
            style={{ flex: 1, backgroundColor: colors.background.background }}
        >
            <View>
                <ThemedText style={styles.text}>Mein Garten</ThemedText>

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
                        data={plants}
                        attribute="Alive"
                        comparisonOperator='=='
                        value={true}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        data={plants}
                        attribute="Days_until_watering"
                        comparisonOperator='=='
                        value={7}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        data={plants}
                        attribute="Days_until_watering"
                        comparisonOperator='=='
                        value={7}
                        returnQueryResult={handleFilterResult}
                    ></PlantFilter>
                    <PlantFilter
                        title="Water in 7 Days"
                        icon="../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png"
                        data={plants}
                        attribute="Days_until_watering"
                        comparisonOperator='=='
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
        </ThemedView>
    );
}

const styles = StyleSheet.create({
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
});
