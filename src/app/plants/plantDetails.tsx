import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    deleteDoc,
    doc,
    documentId,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';

import { Link, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { DeletePlantDialog } from '../../components/ownComponents/plants/deletePlantDialog';
import { Tamagotchi } from '../../components/ownComponents/tamagotchi';
import { ThemedText } from '../../components/themed-text';
import { Heading } from '../../components/ui/heading';
import { Progress, ProgressFilledTrack } from '../../components/ui/progress';
import { Spinner } from '../../components/ui/spinner';
//import { Tabs, TabsContent, TabsContentWrapper, TabsIndicator, TabsList, TabsTrigger, TabsTriggerText } from '../../components/ui/tabs';
import { Text } from '../../components/ui/text';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { Plant } from '../../database/types/Plants';

export default function PlantScreen() {
    const params = useLocalSearchParams<{ plantId: string }>();

    const [plant, setPlant] = useState<Plant>();
    const [loading, setLoading] = useState(true);

    // Attribute der Pflanze
    const [daysSinceWatering, setDaysSinceWatering] = useState<number>();
    const [daysSinceFertilising, setDaysSinceFertilising] = useState<number>();
    const [daysSinceRepotting, setDaysSinceRepotting] = useState<number>();
    const [plantHealth, setPlantHealth] = useState<number>();

    // Bilder
    // const [urlImages, setUrlImages] = useState<string[]>([]);

    // loading indicator states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');
    const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);

    const db = getFirestore();

    // load Plant
    useEffect(() => {
        // console.log('plantDetails mounted');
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

        return () => {
            unsubscribe();
            // console.log('PlantDetails unmounted');
        };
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
            // console.log('plant:', plant);
            // console.log('plant?.Tamagotchi:', plant?.tamagotchi);
            updateDaysSinceWatering();
            updateDaysSinceFertilising();
            updateDaysSinceRepotting();
            //loadImageUrls();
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
        setloadingIndicatorText('Deine Pflanze wird gegossen :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_watered: serverTimestamp(),
        });
        setTimeout(() => {
            setShowLoadingIndicator(false);
        }, 1000);
    }

    async function fertilisePlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanze wird gedüngt :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_fertilised: serverTimestamp(),
        });
        setTimeout(() => {
            setShowLoadingIndicator(false);
        }, 1000);
    }

    async function repottPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanze wird umgetopft :)');
        if (!plant) {
            return;
        }
        const plantRef = doc(db, 'Plants', plant?.id);
        await updateDoc(plantRef, {
            Last_repotted: serverTimestamp(),
        });
        setTimeout(() => {
            setShowLoadingIndicator(false);
        }, 1000);
    }

    // async function loadImageUrls() {
    //     if (!plant) {
    //         return;
    //     }

    //     let imageURLs: string[] = [];
    //     if (
    //         plant.cloudinaryLeafURL.startsWith(
    //             'https://res.cloudinary.com/leaflinkbht/image/upload/',
    //         )
    //     ) {
    //         imageURLs.push(plant.cloudinaryLeafURL);
    //     }
    //     if (
    //         plant.cloudinaryFlowerURL.startsWith(
    //             'https://res.cloudinary.com/leaflinkbht/image/upload/',
    //         )
    //     ) {
    //         imageURLs.push(plant.cloudinaryFlowerURL);
    //     }

    //     setUrlImages(imageURLs);
    //     console.log(`Images URL: ${urlImages}`)
    // }

    // Delete Plant
    async function deletePlant(deleteItem: boolean) {
        console.log(deleteItem);
        if (deleteItem) {
            try {
                console.log(`Deleting plant with id ${params.plantId}.`);
                const docRef = doc(db, 'Plants', params.plantId);

                await deleteDoc(docRef);

                router.dismissAll();
            } catch (error) {
                console.error('Failed to delete plant:', error);
            }
        } else {
            setShowDeleteDialog(false);
        }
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

            {/* Delete-Dialog */}
            {showDeleteDialog && <DeletePlantDialog onClose={deletePlant} />}

            {/* Header Pflanzentitel etc*/}
            <View style={styles.headerContainer}>
                {/* Delete-Buttons */}
                <View style={{ width: '100%', alignItems: 'flex-end' }}>
                    <Pressable
                        style={styles.deleteBtn}
                        onPress={() => setShowDeleteDialog(true)}
                    >
                        <Icons.delete.Lib
                            name={Icons.delete.name}
                            size={20}
                            color={colors.background.white}
                        />
                    </Pressable>
                </View>

                {/* Tamagotchi */}
                {plant?.tamagotchi && <Tamagotchi plant={plant} />}

                {/* Titel */}
                <Heading size="xl" style={styles.plantName}>
                    {plant.Name}
                </Heading>
                <Text style={styles.speciesText}>
                    <Icons.flower.Lib
                        name={Icons.flower.name}
                        size={14}
                        color={colors.green.success700}
                    />{' '}
                    {plant.Species}
                </Text>
                <View style={styles.levelBadge}>
                    <Text style={styles.levelText}>
                        LVL
                        {plant.Level}
                    </Text>
                </View>
            </View>

            {/* Status-Leiste */}
            <View style={styles.actionCard}>

                {/* Health-Bar */}
                <View >
                    <View>
                        <Text>Leben</Text>
                        <Progress
                            value={
                                plant
                                    ? (plant.Health /
                                        10) *
                                    100
                                    : 0
                            }
                            className="h-2 w-full rounded-full bg-red-100"
                            orientation="horizontal"
                        >
                            <ProgressFilledTrack style={styles.progressFillHealth} />
                        </Progress>
                        <Text></Text>
                    </View>
                </View>

                {/* Durst-Bar / Wasser-bar */}
                <View>
                    <View>
                        <View style={{ flexDirection: 'row' }}>
                            <Icons.droplet.Lib
                                name={Icons.droplet.name}
                                size={18}
                                color={colors.blue.blue}
                            />
                            <Text>Wasser</Text>
                        </View>
                        <Progress
                            value={
                                daysSinceWatering !== undefined
                                    ? ((plant.Days_until_watering -
                                        daysSinceWatering) /
                                        plant.Days_until_watering) *
                                    100
                                    : 0
                            }
                            className="h-2 w-full rounded-full bg-blue-100"
                            orientation="horizontal"
                        >
                            <ProgressFilledTrack style={styles.progressFillWater} />
                        </Progress>
                        <Text></Text>
                    </View>
                </View>

                {/* Hunger-Bar / Dünger-bar */}
                <View>
                    <View>
                        <View style={{ flexDirection: 'row' }}>
                            <Icons.apple.Lib
                                name={Icons.apple.name}
                                size={18}
                                color={colors.green.success700}
                            />
                            <Text>Dünger</Text>
                        </View>
                        <Progress
                            value={
                                daysSinceFertilising !== undefined
                                    ? ((plant.Days_until_fertilising -
                                        daysSinceFertilising) /
                                        plant.Days_until_fertilising) *
                                    100
                                    : 0
                            }
                            className="h-2 w-full rounded-full bg-green-100"
                            orientation="horizontal"
                        >
                            <ProgressFilledTrack
                                style={styles.progressFillFertilize}
                            />
                        </Progress>
                        <Text></Text>
                    </View>
                </View>
            </View>

            {/* Tabs Pflege - Krankheit */}

            {/* <Tabs defaultValue="care"> */}
                {/* Tabbar */}
                {/* <TabsList>
                    <TabsTrigger value="care">
                        <TabsTriggerText>Pflege</TabsTriggerText>
                    </TabsTrigger>
                    <TabsTrigger value="disease">
                        <TabsTriggerText>Krankheiten</TabsTriggerText>
                    </TabsTrigger>
                    <TabsIndicator />
                </TabsList> */}

                {/* Tab-Content */}
                {/* <TabsContentWrapper> */}

                    {/* Pflege-Tab */}
                    {/* <TabsContent> */}

                        {/* Gießen */}
                        {/* <View style={styles.actionCard}>
                            <View style={styles.cardTopRow}>
                                <View>
                                    <Text style={styles.actionTitle}>Gießen</Text>
                                    <Text style={styles.subText}>
                                        Alle {plant.Days_until_watering} Tage
                                    </Text>
                                </View>
                                <Pressable
                                    style={[styles.actionBtn, styles.waterBtn]}
                                    onPress={waterPlant}
                                >
                                    <Icons.droplet.Lib
                                        name={Icons.droplet.name}
                                        size={18}
                                        color={colors.blue.blue}
                                    />
                                    <Text style={styles.btnText}>Gießen</Text>
                                </Pressable>
                            </View>

                            <View>
                                <Progress
                                    value={
                                        daysSinceWatering !== undefined
                                            ? ((plant.Days_until_watering -
                                                daysSinceWatering) /
                                                plant.Days_until_watering) *
                                            100
                                            : 0
                                    }
                                    className="h-2 w-full rounded-full bg-gray-100"
                                    orientation="horizontal"
                                >
                                    <ProgressFilledTrack style={styles.progressFillWater} />
                                </Progress>
                                {daysSinceWatering !== undefined &&
                                    plant.Days_until_watering - daysSinceWatering > 0 ? (
                                    <Text style={styles.countdownText}>
                                        In{' '}
                                        {daysSinceWatering !== undefined
                                            ? plant.Days_until_watering - daysSinceWatering
                                            : '--'}{' '}
                                        Tagen fällig
                                    </Text>
                                ) : (
                                    <Text style={styles.countdownText}>
                                        Seit{' '}
                                        {daysSinceWatering !== undefined
                                            ? daysSinceWatering - plant.Days_until_watering
                                            : '--'}{' '}
                                        Tagen überfällig
                                    </Text>
                                )}
                            </View>
                        </View> */}

                        {/* Düngen */}
                        {/* <View style={styles.actionCard}>
                            <View style={styles.cardTopRow}>
                                <View>
                                    <Text style={styles.actionTitle}>Düngen</Text>
                                    <Text style={styles.subText}>
                                        Alle {plant.Days_until_fertilising} Tage
                                    </Text>
                                </View>
                                <Pressable
                                    style={[styles.actionBtn, styles.fertiliseBtn]}
                                    onPress={fertilisePlant}
                                >
                                    <Icons.apple.Lib
                                        name={Icons.apple.name}
                                        size={18}
                                        color={colors.green.success700}
                                    />
                                    <Text style={styles.btnText}>Düngen</Text>
                                </Pressable>
                            </View>

                            <View>
                                <Progress
                                    value={
                                        daysSinceFertilising !== undefined
                                            ? ((plant.Days_until_fertilising -
                                                daysSinceFertilising) /
                                                plant.Days_until_fertilising) *
                                            100
                                            : 0
                                    }
                                    className="h-2 w-full rounded-full bg-gray-100"
                                    orientation="horizontal"
                                >
                                    <ProgressFilledTrack
                                        style={styles.progressFillFertilize}
                                    />
                                </Progress>
                                {daysSinceFertilising !== undefined &&
                                    plant.Days_until_fertilising - daysSinceFertilising > 0 ? (
                                    <Text style={styles.countdownText}>
                                        In{' '}
                                        {daysSinceFertilising !== undefined
                                            ? plant.Days_until_fertilising -
                                            daysSinceFertilising
                                            : '--'}{' '}
                                        Tagen fällig
                                    </Text>
                                ) : (
                                    <Text style={styles.countdownText}>
                                        Seit{' '}
                                        {daysSinceFertilising !== undefined
                                            ? daysSinceFertilising -
                                            plant.Days_until_fertilising
                                            : '--'}{' '}
                                        Tagen überfällig
                                    </Text>
                                )}
                            </View>
                        </View> */}

                        {/* Umtopfen */}
                        {/* <View style={styles.actionCard}>
                            <View style={styles.cardTopRow}>
                                <View>
                                    <Text style={styles.actionTitle}>Umtopfen</Text>
                                    <Text style={styles.subText}>
                                        Alle {plant.Days_until_repotting} Tage
                                    </Text>
                                </View>
                                <Pressable
                                    style={[styles.actionBtn, styles.repottBtn]}
                                    onPress={repottPlant}
                                >
                                    <Icons.pot.Lib
                                        name={Icons.pot.name}
                                        size={18}
                                        color={colors.error.brown}
                                    />
                                    <Text style={styles.btnText}>Umtopfen</Text>
                                </Pressable>
                            </View>

                            <View>
                                <Progress
                                    value={
                                        daysSinceRepotting !== undefined
                                            ? ((plant.Days_until_repotting -
                                                daysSinceRepotting) /
                                                plant.Days_until_repotting) *
                                            100
                                            : 0
                                    }
                                    className="h-2 w-full rounded-full bg-gray-100"
                                    orientation="horizontal"
                                >
                                    <ProgressFilledTrack style={styles.progressFillRepot} />
                                </Progress>
                                {daysSinceRepotting !== undefined &&
                                    plant.Days_until_repotting - daysSinceRepotting > 0 ? (
                                    <Text style={styles.countdownText}>
                                        In{' '}
                                        {daysSinceRepotting !== undefined
                                            ? plant.Days_until_repotting -
                                            daysSinceRepotting
                                            : '--'}{' '}
                                        Tagen fällig
                                    </Text>
                                ) : (
                                    <Text style={styles.countdownText}>
                                        Seit{' '}
                                        {daysSinceRepotting !== undefined
                                            ? daysSinceRepotting -
                                            plant.Days_until_repotting
                                            : '--'}{' '}
                                        Tagen überfällig
                                    </Text>
                                )}
                            </View>
                        </View>
                    </TabsContent> */}


                    {/* Krankheiten-Tab */}
                    {/* <TabsContent>
                        <View>
                            <Link
                                href={{
                                    pathname: '/plants/editPlant',
                                    params: { plantId: params.plantId },
                                }}
                                push
                                asChild
                            >
                                <Pressable style={styles.actionBtn}>
                                    <Icons.flower.Lib
                                        name={Icons.flower.name}
                                        size={20}
                                        color={colors.green.success700}
                                    />
                                    <Text>Bearbeiten</Text>
                                </Pressable>
                            </Link>
                        </View>
                    </TabsContent>

                </TabsContentWrapper>
            </ Tabs> */}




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
        flex: 1,
        backgroundColor: colors.background.background,
        padding: 16,
    },

    // Header Styles
    headerContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: colors.green.success300,
        padding: 16,
        borderRadius: 20,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    plantName: {
        marginTop: 20,
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text.gray,
    },
    speciesText: {
        fontSize: 14,
        color: colors.text.gray,
        marginTop: 4,
        fontStyle: 'italic',
    },
    levelBadge: {
        backgroundColor: colors.green.success700,
        marginTop: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
    },
    levelText: {
        color: colors.background.white,
        fontSize: 12,
        fontWeight: 'bold',
    },

    // Sektion Karten Gießen, Düngen, Umtopfen
    actionCard: {
        backgroundColor: colors.green.lightGreen,
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 2,
    },
    cardTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    subText: {
        fontSize: 12,
        color: colors.text.secondary,
        marginTop: 2,
    },

    // Buttons (
    actionBtn: {
        flexDirection: 'row',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 110,
    },
    btnText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.black.black,
    },

    deleteBtn: {
        width: 35,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100,
        backgroundColor: colors.error.red,
    },

    waterBtn: {
        backgroundColor: colors.blue.lightBlue,
    },

    fertiliseBtn: {
        backgroundColor: colors.green.detailA,
    },

    repottBtn: {
        backgroundColor: colors.orange.orange,
    },

    // Progressbars & Countdown
    countdownText: {
        fontSize: 12,
        fontWeight: '500',
        color: colors.text.secondary,
        marginTop: 6,
        textAlign: 'right',
    },

    progressFillHealth: {
        height: '100%',
        backgroundColor: colors.error.red,
        borderRadius: 99,
    },
    progressFillWater: {
        height: '100%',
        backgroundColor: colors.blue.blue,
        borderRadius: 99,
    },
    progressFillFertilize: {
        height: '100%',
        backgroundColor: colors.green.success700,
        borderRadius: 99,
    },
    progressFillRepot: {
        height: '100%',
        backgroundColor: colors.orange.orange400,
        borderRadius: 99,
    },
});
