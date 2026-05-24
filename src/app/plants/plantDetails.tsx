import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    doc,
    documentId,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { ThemedText } from '../../components/themed-text';
import { Heading } from '../../components/ui/heading';
import { Progress, ProgressFilledTrack } from '../../components/ui/progress';
import { Spinner } from '../../components/ui/spinner';
import { Text } from '../../components/ui/text';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { Plant } from '../../database/types/Plants';

export default function PlantScreen() {
    const params = useLocalSearchParams<{ plantId: string }>();

    const [plant, setPlant] = useState<Plant>();
    const [loading, setLoading] = useState(true);

    const [daysSinceWatering, setDaysSinceWatering] = useState<number>()

    // loading indicator states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');

    const db = getFirestore();

    // load Plant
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
                // loadPlantFromAsyncStorage();
            },
            (error) => {
                console.error('Error fetching real-time updates: ', error);
                loadPlantFromAsyncStorage();
            },
        );

        return () => unsubscribe();
    }, [db, params.plantId]);

    // Wird glaube ich nicht gebraucht, würde aber die Pflanze aus dem async-storage holen
    async function loadPlantFromAsyncStorage() {
        var tempPlants = await AsyncStorage.getItem('@currentPlants');
        if (tempPlants) {
            var tempPlantsArray: Plant[] = JSON.parse(tempPlants);
            tempPlantsArray.forEach(plant => {
                if (plant.id === params.plantId) {
                    setPlant(plant);
                }
            });
        }
    }

    // set States
    useEffect(() => {
        if (plant) {
            loadDaysSinceWatering();
        }
    }, [plant]);

    function loadDaysSinceWatering() {

        if (!plant?.Last_watered) {
            return;
        }
        const date = new Date();
        const lastWateredDays = plant?.Last_watered.toDate();
        if (lastWateredDays) {
            const diffMs = date.getTime() - lastWateredDays.getTime();
            // Convert milliseconds into days:
            // 1000 ms = 1 second
            // 60 sec = 1 minute
            // 60 min = 1 hour
            // 24 hours = 1 day
            const diffDays = Math.floor(
                diffMs / (1000 * 60 * 60 * 24)
            );
            setDaysSinceWatering(diffDays);
        }
    }

    // update field "Watered_last" in firestore
    async function waterPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText("Deine pflanze wird gegossen :)")

        if (!plant) {
            return;
        }
        const plantRef = doc(db, "Plants", plant?.id);

        // Set the "capital" field of the city 'DC'
        await updateDoc(plantRef, {
            Last_watered: serverTimestamp()
        });


        setShowLoadingIndicator(false);
    }


    // loading
    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    // failed to load
    if (!plant) {
        return <ThemedText>Could not find your plant :/</ThemedText>;
    }

    return (
        <View>
            {/* Loading Indicator */}
            <Modal
                transparent={true}
                animationType="fade"
                visible={showLoadingIndicator}
            >
                <APILoadingIndicator text={loadingIndicatorText} />
            </Modal>
            {/* Pictures */}
            {/* Tamagotchi */}


            <Heading size="md" className="mb-1">
                {plant.Name}
            </Heading>
            <Text style={styles.text} size="sm">
                Species: {plant.Species}
            </Text>
            <Text style={styles.text} size="sm">
                Water every {plant.Days_until_watering} Days
            </Text>
            <Text style={styles.text} size="sm">
                Water in {daysSinceWatering !== undefined ?
                    plant.Days_until_watering - daysSinceWatering
                    : "loading"
                } Days
            </Text>
            <Progress value={
                daysSinceWatering !== undefined ?
                    ((plant.Days_until_watering - daysSinceWatering) / plant.Days_until_watering) * 100
                    : 0
            } className="w-full h-3 bg-gray-200 rounded-full" orientation="horizontal" >
                <ProgressFilledTrack style={{ height: 30, borderWidth: 1 }} className="bg-cyan-600 rounded-full" />
            </Progress>
            <Pressable
                style={styles.waterBtn}
                onPress={waterPlant}
            >
                <Icons.watering.Lib
                    name={Icons.watering.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>
                    Gießen
                </Text>
            </Pressable>

            <Text style={styles.text} size="sm">
                Level: {plant.Level}
            </Text>



        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.background.white,
        margin: 8,
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: colors.text.main,
    },
    waterBtn: {
        backgroundColor: colors.green.lightGreen,
        flexDirection: 'row',
        gap: 10,
        marginHorizontal: 25,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
});
