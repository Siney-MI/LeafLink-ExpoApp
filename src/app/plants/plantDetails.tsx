import { Box, HorizontalCenteredHeroCarousel, Host } from '@expo/ui/jetpack-compose';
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
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, View } from 'react-native';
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

    const [daysSinceWatering, setDaysSinceWatering] = useState<number>();
    const [daysSinceFertilising, setDaysSinceFertilising] = useState<number>();
    const [daysSinceRepotting, setDaysSinceRepotting] = useState<number>();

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
            updateDaysSinceWatering();
            updateDaysSinceFertilising();
            updateDaysSinceRepotting();
        }
    }, [plant]);

    // watering
    function updateDaysSinceWatering() {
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

    // fertilising
    function updateDaysSinceFertilising() {
        if (!plant?.Last_fertilised) {
            return;
        }
        console.log("update");
        const date = new Date();
        const lastFertilisedDays = plant?.Last_fertilised.toDate();
        if (lastFertilisedDays) {
            const diffMs = date.getTime() - lastFertilisedDays.getTime();
            // Convert milliseconds into days:
            // 1000 ms = 1 second
            // 60 sec = 1 minute
            // 60 min = 1 hour
            // 24 hours = 1 day
            const diffDays = Math.floor(
                diffMs / (1000 * 60 * 60 * 24)
            );
            setDaysSinceFertilising(diffDays);
        }
    }

    // repotting
    function updateDaysSinceRepotting() {
        if (!plant?.Last_repotted) {
            return;
        }
        const date = new Date();
        const lastRepottedDays = plant?.Last_repotted.toDate();
        if (lastRepottedDays) {
            const diffMs = date.getTime() - lastRepottedDays.getTime();
            // Convert milliseconds into days:
            // 1000 ms = 1 second
            // 60 sec = 1 minute
            // 60 min = 1 hour
            // 24 hours = 1 day
            const diffDays = Math.floor(
                diffMs / (1000 * 60 * 60 * 24)
            );
            setDaysSinceRepotting(diffDays);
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
        await updateDoc(plantRef, {
            Last_watered: serverTimestamp()
        });
        setShowLoadingIndicator(false);
    }

    async function fertilisePlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText("Deine pflanze wird gedüngt :)")
        if (!plant) {
            return;
        }
        const plantRef = doc(db, "Plants", plant?.id);
        await updateDoc(plantRef, {
            Last_fertilised: serverTimestamp()
        });
        setShowLoadingIndicator(false);
    }

    async function repottPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText("Deine pflanze wird umgetopft :)")
        if (!plant) {
            return;
        }
        const plantRef = doc(db, "Plants", plant?.id);
        await updateDoc(plantRef, {
            Last_repotted: serverTimestamp()
        });
        setShowLoadingIndicator(false);
        Alert.alert(
            'GIG',
            'Getopft Ist Geil',
            [
                {
                    text: '🤤',
                    style: 'cancel',
                },
            ],
        );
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
            {/* Pictures Carousel */}
            <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
                <HorizontalCenteredHeroCarousel itemSpacing={8}>
                    <Box><Text>Box1</Text></Box>
                    <Box><Text>Box2</Text></Box>
                </HorizontalCenteredHeroCarousel>
            </Host>
            {/* Tamagotchi */}


            <Heading size="md" className="mb-1">
                {plant.Name}
            </Heading>
            <Text style={styles.text} size="sm">
                Species: {plant.Species}
            </Text>

            {/* Gießen */}
            <Text style={styles.text} size="sm">
                Water every {plant.Days_until_watering} Days
            </Text>
            <Text style={styles.text} size="sm">
                Gießen in {daysSinceWatering !== undefined ?
                    plant.Days_until_watering - daysSinceWatering
                    : "loading"
                } Tagen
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
                <Icons.droplet.Lib
                    name={Icons.droplet.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>
                    Gießen
                </Text>
            </Pressable>

            {/* Düngen */}
            <Text style={styles.text} size="sm">
                Dünge alle {plant.Days_until_fertilising} Days
            </Text>
            <Text style={styles.text} size="sm">
                Düngen in {daysSinceFertilising !== undefined ?
                    plant.Days_until_fertilising - daysSinceFertilising
                    : "'loading'"
                } Tagen
            </Text>
            <Progress value={
                daysSinceFertilising !== undefined ?
                    ((plant.Days_until_fertilising - daysSinceFertilising) / plant.Days_until_fertilising) * 100
                    : 0
            } className="w-full h-3 bg-gray-200 rounded-full" orientation="horizontal" >
                <ProgressFilledTrack style={{ height: 30, borderWidth: 1 }} className="bg-emerald-600 rounded-full" />
            </Progress>
            <Pressable
                style={styles.fertiliseBtn}
                onPress={fertilisePlant}
            >
                <Icons.seedPlus.Lib
                    name={Icons.seedPlus.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>
                    Düngen
                </Text>
            </Pressable>

            {/* Umtopfen */}
            <Text style={styles.text} size="sm">
                Topf alle {plant.Days_until_repotting} Days um
            </Text>
            <Text style={styles.text} size="sm">
                Umtopfen in {daysSinceRepotting !== undefined ?
                    plant.Days_until_repotting - daysSinceRepotting
                    : "'loading'"
                } Tagen
            </Text>
            <Progress value={
                daysSinceRepotting !== undefined ?
                    ((plant.Days_until_repotting - daysSinceRepotting) / plant.Days_until_repotting) * 100
                    : 0
            } className="w-full h-3 bg-gray-200 rounded-full" orientation="horizontal" >
                <ProgressFilledTrack style={{ height: 30, borderWidth: 1 }} className="bg-amber-600 rounded-full" />
            </Progress>
            <Pressable
                style={styles.repottBtn}
                onPress={repottPlant}
            >
                <Icons.pot.Lib
                    name={Icons.pot.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>
                    Umtopfen
                </Text>
            </Pressable>

            <Text style={styles.text} size="sm">
                Level: {plant.Level}
            </Text>

            {/* Zum Games Screen */}
            {/* Button geht noch nicht */}
            <View>
                <Link
                    href={{
                        pathname: '../../games',
                        params: {},
                    }}
                    push
                    asChild
                >

                    <Pressable
                        style={styles.repottBtn}
                    >
                        <Icons.game.Lib
                            name={Icons.game.name}
                            size={20}
                            color={colors.green.success700}
                        />
                        <Text>
                            Games
                        </Text>
                    </Pressable>
                </Link>
            </View>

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
        backgroundColor: colors.blue.lightBlue,
        flexDirection: 'row',
        gap: 10,
        marginHorizontal: 25,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    fertiliseBtn: {
        backgroundColor: colors.green.success300,
        flexDirection: 'row',
        gap: 10,
        marginHorizontal: 25,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
    repottBtn: {
        backgroundColor: colors.orange.orange100,
        flexDirection: 'row',
        gap: 10,
        marginHorizontal: 25,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
    },
});
