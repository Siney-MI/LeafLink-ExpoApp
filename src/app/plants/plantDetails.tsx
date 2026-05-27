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
import { Alert, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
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
    // const [loadingImage, setLoadingImage] = useState<boolean>(true);

    const [daysSinceWatering, setDaysSinceWatering] = useState<number>();
    const [daysSinceFertilising, setDaysSinceFertilising] = useState<number>();
    const [daysSinceRepotting, setDaysSinceRepotting] = useState<number>();
    // const [urlImages, setUrlImages] = useState<string[]>([]);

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
        let tempPlants = await AsyncStorage.getItem('@currentPlants');
        if (tempPlants) {
            let tempPlantsArray: Plant[] = JSON.parse(tempPlants);
            tempPlantsArray.forEach((plant) => {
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
            loadImageUrls();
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
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            setDaysSinceWatering(diffDays);
        }
    }

    // fertilising
    function updateDaysSinceFertilising() {
        if (!plant?.Last_fertilised) {
            return;
        }
        console.log('update');
        const date = new Date();
        const lastFertilisedDays = plant?.Last_fertilised.toDate();
        if (lastFertilisedDays) {
            const diffMs = date.getTime() - lastFertilisedDays.getTime();
            // Convert milliseconds into days:
            // 1000 ms = 1 second
            // 60 sec = 1 minute
            // 60 min = 1 hour
            // 24 hours = 1 day
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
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
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            setDaysSinceRepotting(diffDays);
        }
    }

    // update field "Watered_last" in firestore
    async function waterPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine pflanze wird gegossen :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_watered: serverTimestamp(),
        });
        setShowLoadingIndicator(false);
    }

    async function fertilisePlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine pflanze wird gedüngt :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_fertilised: serverTimestamp(),
        });
        setShowLoadingIndicator(false);
    }

    async function repottPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine pflanze wird umgetopft :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_repotted: serverTimestamp(),
        });
        setShowLoadingIndicator(false);
        Alert.alert('GIG', 'Getopft Ist Geil', [
            {
                text: '🤤',
                style: 'cancel',
            },
        ]);
    }

    async function loadImageUrls() {
        if (!plant) {
            return;
        }
        // setLoadingImage(true);

        let imageURLs: string[] = [];
        if (
            plant.cloudinaryLeafURL.startsWith(
                'https://res.cloudinary.com/leaflinkbht/image/upload/',
            )
        ) {
            imageURLs.push(plant.cloudinaryLeafURL);
        }
        if (
            plant.cloudinaryFlowerURL.startsWith(
                'https://res.cloudinary.com/leaflinkbht/image/upload/',
            )
        ) {
            imageURLs.push(plant.cloudinaryFlowerURL);
        }

        // setUrlImages(imageURLs);
        // setLoadingImage(false);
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
        <ScrollView style={styles.card}>
            {/* Loading Indicator */}
            <Modal
                transparent={true}
                animationType="fade"
                visible={showLoadingIndicator}
            >
                <APILoadingIndicator text={loadingIndicatorText} />
            </Modal>
            {/* Pictures Carousel */}
            {/* Show skeleton when images are still loading */}
            {/* {loadingImage ?
                <Skeleton variant="sharp" className="h-[100px]" />
                :
                <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
                    <HorizontalCenteredHeroCarousel itemSpacing={8}>
                        {urlImages.length > 0 ?
                            urlImages.map(url =>
                                <Image
                                    key={url}
                                    source={{ uri: url }}
                                    style={{ width: 300, height: 300 }}
                                    onLoadStart={() => { setLoadingImage(true) }}
                                    onLoadEnd={() => { setLoadingImage(false) }}></Image>
                            )
                            :
                            <></>

                        }
                    </HorizontalCenteredHeroCarousel>
                </Host>
            } */}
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
                Gießen in{' '}
                {daysSinceWatering !== undefined
                    ? plant.Days_until_watering - daysSinceWatering
                    : 'loading'}{' '}
                Tagen
            </Text>
            <Progress
                value={
                    daysSinceWatering !== undefined
                        ? ((plant.Days_until_watering - daysSinceWatering) /
                              plant.Days_until_watering) *
                          100
                        : 0
                }
                className="h-3 w-full rounded-full bg-gray-200"
                orientation="horizontal"
            >
                <ProgressFilledTrack style={styles.progressFillWater} />
            </Progress>
            <Pressable style={styles.waterBtn} onPress={waterPlant}>
                <Icons.droplet.Lib
                    name={Icons.droplet.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>Gießen</Text>
            </Pressable>

            {/* Düngen */}
            <Text style={styles.text} size="sm">
                Dünge alle {plant.Days_until_fertilising} Days
            </Text>
            <Text style={styles.text} size="sm">
                Düngen in{' '}
                {daysSinceFertilising !== undefined
                    ? plant.Days_until_fertilising - daysSinceFertilising
                    : "'loading'"}{' '}
                Tagen
            </Text>
            <Progress
                value={
                    daysSinceFertilising !== undefined
                        ? ((plant.Days_until_fertilising -
                              daysSinceFertilising) /
                              plant.Days_until_fertilising) *
                          100
                        : 0
                }
                className="h-3 w-full rounded-full bg-gray-200"
                orientation="horizontal"
            >
                <ProgressFilledTrack style={styles.progressFillFertilize} />
            </Progress>
            <Pressable style={styles.fertiliseBtn} onPress={fertilisePlant}>
                <Icons.seedPlus.Lib
                    name={Icons.seedPlus.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>Düngen</Text>
            </Pressable>

            {/* Umtopfen */}
            <Text style={styles.text} size="sm">
                Topf alle {plant.Days_until_repotting} Days um
            </Text>
            <Text style={styles.text} size="sm">
                Umtopfen in{' '}
                {daysSinceRepotting !== undefined
                    ? plant.Days_until_repotting - daysSinceRepotting
                    : "'loading'"}{' '}
                Tagen
            </Text>
            <Progress
                value={
                    daysSinceRepotting !== undefined
                        ? ((plant.Days_until_repotting - daysSinceRepotting) /
                              plant.Days_until_repotting) *
                          100
                        : 0
                }
                className="h-3 w-full rounded-full bg-gray-200"
                orientation="horizontal"
            >
                <ProgressFilledTrack style={styles.progressFillRepot} />
            </Progress>
            <Pressable style={styles.repottBtn} onPress={repottPlant}>
                <Icons.pot.Lib
                    name={Icons.pot.name}
                    size={20}
                    color={colors.green.success700}
                />
                <Text>Umtopfen</Text>
            </Pressable>

            <Text style={styles.text} size="sm">
                Level: {plant.Level}
            </Text>

            {/* Zum Games Screen */}
            {/* Button geht noch nicht */}
            {/* <View>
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
            </View> */}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.background.white,
        marginVertical: 12,
        marginHorizontal: 16,
        padding: 20,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },

    text: {
        color: colors.text.main,
        marginBottom: 6,
        marginTop: 2,
        fontSize: 15,
        lineHeight: 22,
    },

    progressContainer: {
        marginTop: 8,
        marginBottom: 18,
    },

    progressBar: {
        width: '100%',
        height: 16,
        backgroundColor: '#E5E7EB',
        borderRadius: 999,
        overflow: 'hidden',
        marginTop: 8,
        marginBottom: 6,
    },

    progressFillWater: {
        height: '100%',
        backgroundColor: '#06B6D4',
        borderRadius: 999,
    },

    progressFillFertilize: {
        height: '100%',
        backgroundColor: '#10B981',
        borderRadius: 999,
    },

    progressFillRepot: {
        height: '100%',
        backgroundColor: '#F59E0B',
        borderRadius: 999,
    },

    waterBtn: {
        backgroundColor: colors.blue.lightBlue,
        flexDirection: 'row',
        gap: 12,
        marginHorizontal: 12,
        marginTop: 12,
        marginBottom: 24,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },

    fertiliseBtn: {
        backgroundColor: colors.green.success300,
        flexDirection: 'row',
        gap: 12,
        marginHorizontal: 12,
        marginTop: 12,
        marginBottom: 24,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },

    repottBtn: {
        backgroundColor: colors.orange.orange100,
        flexDirection: 'row',
        gap: 12,
        marginHorizontal: 12,
        marginTop: 12,
        marginBottom: 24,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },
});
