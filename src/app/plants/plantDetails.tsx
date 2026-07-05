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
    Timestamp,
    updateDoc,
    where,
} from '@react-native-firebase/firestore';

import { Image } from 'expo-image';
import { Link, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { CurePlantDialog } from '../../components/ownComponents/plants/curePlantDialog';
import { DeletePlantDialog } from '../../components/ownComponents/plants/deletePlantDialog';
import { RevivePlantDialog } from '../../components/ownComponents/plants/revivePlantDialog';
import { Tamagotchi } from '../../components/ownComponents/tamagotchi';
import { ThemedText } from '../../components/themed-text';
import { Heading } from '../../components/ui/heading';
import { Progress, ProgressFilledTrack } from '../../components/ui/progress';
import { Spinner } from '../../components/ui/spinner';
import { Switch } from '../../components/ui/switch';
import { Text } from '../../components/ui/text';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { KnownDisease } from '../../database/types/KnownDisease';
import { KnownPlant } from '../../database/types/KnownPlants';
import { Plant } from '../../database/types/Plants';
import { KnownDiseaseService } from '../../services/disease/knownDiseaseService';
import { PlantService } from '../../services/plants/plantService';

import calculatePlantAge, {
    calculateLastFertilised,
    calculateLastRepotted,
    calculateLastWatered,
} from '../../utils/calculatePlantInfos';
import { getKnownPlantBySpecies } from '../../utils/known-plants';
import { waterPlantById } from '../../utils/plantCare';

export default function PlantScreen() {
    const params = useLocalSearchParams<{ plantId: string }>();
    const insets = useSafeAreaInsets();

    const [plant, setPlant] = useState<Plant>();
    const [knownPlant, setKnownPlant] = useState<KnownPlant>();
    const [knownDisease, setKnownDisease] = useState<KnownDisease | ''>();

    const [loading, setLoading] = useState(true);

    // Attribute der Pflanze
    const [daysSinceWatering, setDaysSinceWatering] = useState<number>();
    const [daysSinceFertilising, setDaysSinceFertilising] = useState<number>();
    const [daysSinceRepotting, setDaysSinceRepotting] = useState<number>();

    // Bilder
    // const [urlImages, setUrlImages] = useState<string[]>([]);

    // loading indicator states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');
    const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
    const [showReviveDialog, setShowReviveDialog] = useState<boolean>(false);
    const [showCureDialog, setShowCureDialog] = useState<boolean>(false);

    // Detail-Tabs
    const [detailTab, setDetailTab] = useState<'care' | 'infos' | 'disease'>(
        'care',
    );
    const [showImage, setShowImage] = useState(false);
    const toggleSwitch = () => setShowImage((previousState) => !previousState);
    const [showFlowerImage, setShowFlowerImage] = useState(false);

    const db = getFirestore();

    // load Plant
    useEffect(() => {
        console.log('plantDetails mounted');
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
            console.log('PlantDetails unmounted');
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
            loadKnownPlant();
            loadKnownDisease();
            //loadImageUrls();
        }
    }, [plant]);

    useEffect(() => {
        console.log('Update Disease');
        const updateDisease = async () => {
            if (!plant) {
                return;
            }
            const tempPlant = await PlantService.getPlantById(plant.id);
            console.log(tempPlant?.disease);
            if (!tempPlant) {
                return;
            }
            setPlant(tempPlant);
            loadKnownDisease();
        };

        updateDisease();
    }, [showCureDialog]);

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

    async function loadKnownPlant() {
        if (!plant || !plant.Species) {
            return;
        }
        try {
            const knownPlantDoc = await getKnownPlantBySpecies(plant.Species);
            if (knownPlantDoc) {
                setKnownPlant(knownPlantDoc);
            }
        } catch (error) {
            console.log('Konnte knownPlant nicht laden:', error);
        }
    }

    async function loadKnownDisease() {
        if (!plant || plant.disease === '') {
            setKnownDisease('');
            return;
        }
        const knownDiseaseDoc = await KnownDiseaseService.getKnownDiseaseByName(
            plant.disease,
        );
        if (!knownDiseaseDoc) {
            return;
        }
        setKnownDisease(knownDiseaseDoc);
    }

    // update field "Watered_last" in firestore
    async function waterPlant() {
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanze wird gegossen :)');
        if (!plant) {
            return;
        }

        await waterPlantById(plant);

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

    // Pflanze wiederbeleben
    async function revivePlant(reviveItem: boolean) {
        if (reviveItem) {
            try {
                if (plant) {
                    await PlantService.updatePlant(plant.id, {
                        Health: 5,
                        Alive: true,
                        Last_watered: Timestamp.now(),
                    });
                    setShowReviveDialog(false);
                }
            } catch (error) {
                console.error('Failed to revive plant:', error);
            }
        } else {
            setShowReviveDialog(false);
        }
    }

    // Krankheit aus Pflanze löschen
    async function curePlant(cureItem: boolean) {
        if (cureItem) {
            try {
                if (plant) {
                    await PlantService.updatePlant(plant.id, {
                        Health:
                            plant.Health <= 8 ? plant.Health + 2 : plant.Health,
                        disease: '',
                    });
                    setShowCureDialog(false);
                }
            } catch (error) {
                console.error('Failed to cure plant:', error);
            }
        } else {
            setShowCureDialog(false);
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

            {/* Revive-Dialog */}
            {showReviveDialog && <RevivePlantDialog onClose={revivePlant} />}

            {/* cure-Dialog */}
            {showCureDialog && <CurePlantDialog onClose={curePlant} />}

            {/* Header Pflanzentitel etc*/}
            <View style={styles.headerContainer}>
                {/* Buttons (Edit und Delete) */}
                <View
                    style={{
                        width: '100%',
                        flexDirection: 'row',
                        alignContent: 'space-between',
                        justifyContent: 'space-between',
                    }}
                >
                    {/* Edit-Button */}
                    <View>
                        <Link
                            href={{
                                pathname: '/plants/editPlant',
                                params: {
                                    plantId: params.plantId,
                                    vaseUrl: plant.tamagotchi.vaseUrl,
                                    bodyUrl: plant.tamagotchi.bodyUrl,
                                    eyesUrl: plant.tamagotchi.eyesUrl,
                                    mouthUrl: plant.tamagotchi.mouthUrl,
                                    glassesUrl: plant.tamagotchi.glassesUrl,
                                    hatUrl: plant.tamagotchi.hatUrl,
                                    hueAngle: plant.tamagotchi.hueAngle,

                                    // uriLeaf: plant.cloudinaryLeafURL,
                                    // uriFlower: plant.cloudinaryFlowerURL
                                },
                            }}
                            push
                            asChild
                        >
                            <Pressable style={styles.editBtn}>
                                <Icons.pen.Lib
                                    name={Icons.pen.name}
                                    size={17}
                                    color={colors.green.success700}
                                />
                                {/* <Text>Bearbeiten</Text> */}
                            </Pressable>
                        </Link>
                    </View>

                    {/* Tamagotchi - Image Switch */}
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 5,
                        }}
                    >
                        <Pressable onPress={toggleSwitch}>
                            <Icons.flower.Lib
                                name={Icons.flower.name}
                                size={20}
                                color={colors.background.white}
                            />
                        </Pressable>
                        <Switch
                            trackColor={{
                                false: colors.error.error50,
                                true: colors.green.lightGreen,
                            }}
                            thumbColor={
                                showImage
                                    ? colors.green.success700
                                    : colors.error.error100
                            }
                            ios_backgroundColor="#3e3e3e"
                            onValueChange={toggleSwitch}
                            value={showImage}
                        />
                        <Pressable onPress={toggleSwitch}>
                            <Icons.image.Lib
                                name={Icons.image.name}
                                size={20}
                                color={colors.background.white}
                            />
                        </Pressable>
                    </View>

                    {/* Delete-Button */}
                    <View>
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
                </View>

                {/* Image or Tamagotchi */}
                {showImage ? (
                    plant.cloudinaryFlowerURL ? (
                        <View>
                            {showFlowerImage ? (
                                <Pressable
                                    onPress={() => setShowFlowerImage(false)}
                                >
                                    <Image
                                        style={styles.image}
                                        source={plant.cloudinaryFlowerURL}
                                        placeholder="Plant Image"
                                        contentFit="cover"
                                    />
                                </Pressable>
                            ) : (
                                <Pressable
                                    onPress={() => setShowFlowerImage(true)}
                                >
                                    <Image
                                        style={styles.image}
                                        source={plant.cloudinaryLeafURL}
                                        placeholder="Plant Image"
                                        contentFit="cover"
                                    />
                                </Pressable>
                            )}

                            {/* Punkte */}
                            <View style={styles.dotContainer}>
                                <View
                                    style={[
                                        styles.dot,
                                        !showFlowerImage && styles.dotActive,
                                    ]}
                                />
                                <View
                                    style={[
                                        styles.dot,
                                        showFlowerImage && styles.dotActive,
                                    ]}
                                />
                            </View>
                        </View>
                    ) : (
                        <Image
                            style={styles.image}
                            source={plant.cloudinaryLeafURL}
                            placeholder="Plant Image"
                            contentFit="cover"
                        />
                    )
                ) : (
                    <>
                        {/* Tamagotchi */}
                        {plant?.tamagotchi && <Tamagotchi plant={plant} />}
                    </>
                )}

                {/* Titel */}
                <Heading size="xl" style={styles.plantName}>
                    {plant.nickName}
                </Heading>
                <Text style={styles.speciesText}>
                    <Icons.flower.Lib
                        name={Icons.flower.name}
                        size={14}
                        color={colors.green.success700}
                    />{' '}
                    {plant.Name}
                </Text>
                {/* <View style={styles.levelBadge}>
                    <Text style={styles.levelText}>LVL {plant.Level}</Text>
                </View> */}
            </View>

            {/* Status-Leiste */}
            <View style={styles.actionCard}>
                {/* Health-Bar */}
                <View>
                    <View>
                        <View style={{ flexDirection: 'row' }}>
                            <Icons.heart.Lib
                                name={Icons.heart.name}
                                size={17}
                                color={colors.error.red}
                            />
                            <Text> Leben</Text>
                        </View>
                        <Progress
                            value={plant ? (plant.Health / 10) * 100 : 0}
                            className="h-2 w-full rounded-full bg-red-100"
                            orientation="horizontal"
                        >
                            <ProgressFilledTrack
                                style={styles.progressFillHealth}
                            />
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
                            <ProgressFilledTrack
                                style={styles.progressFillWater}
                            />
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

            {/* Interaktionen */}
            <View style={styles.interactContainer}>
                {/* Wiederbeleben */}
                {!plant.Alive && (
                    <View>
                        <Pressable
                            style={styles.interactButton}
                            onPress={() => setShowReviveDialog(true)}
                        >
                            <Icons.heartbeat.Lib
                                name={Icons.heartbeat.name}
                                size={20}
                                color={colors.green.success700}
                            />
                            <Text>Wiederbeleben</Text>
                        </Pressable>
                    </View>
                )}
            </View>

            {/* Tabs */}

            {/* Tab-Buttons */}
            <View style={styles.tabsContainer}>
                {/* Care-Tab-Button */}
                <Pressable
                    style={[
                        styles.tab,
                        detailTab === 'care' && styles.activeTab,
                    ]}
                    onPress={() => setDetailTab('care')}
                >
                    <Text>Pflege</Text>
                </Pressable>

                {/* Infos-Tab-Button */}
                <Pressable
                    style={[
                        styles.tab,
                        detailTab === 'infos' && styles.activeTab,
                    ]}
                    onPress={() => setDetailTab('infos')}
                >
                    <Text>Infos</Text>
                </Pressable>

                {/* Diseas-Tab-Button */}
                <Pressable
                    style={[
                        styles.tab,
                        detailTab === 'disease' && styles.activeTab,
                    ]}
                    onPress={() => setDetailTab('disease')}
                >
                    <Text>Krankheiten</Text>
                </Pressable>
            </View>

            {/* Pflege-Tab */}
            {detailTab === 'care' && (
                <View>
                    {/* Gießen */}
                    <View style={styles.actionCard}>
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
                                <ProgressFilledTrack
                                    style={styles.progressFillWater}
                                />
                            </Progress>
                            {daysSinceWatering !== undefined &&
                            plant.Days_until_watering - daysSinceWatering >
                                0 ? (
                                <Text style={styles.countdownText}>
                                    In{' '}
                                    {daysSinceWatering !== undefined
                                        ? plant.Days_until_watering -
                                          daysSinceWatering
                                        : '--'}{' '}
                                    Tagen fällig
                                </Text>
                            ) : (
                                <Text style={styles.countdownText}>
                                    Seit{' '}
                                    {daysSinceWatering !== undefined
                                        ? daysSinceWatering -
                                          plant.Days_until_watering
                                        : '--'}{' '}
                                    Tagen überfällig
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Düngen */}
                    <View style={styles.actionCard}>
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
                            plant.Days_until_fertilising -
                                daysSinceFertilising >
                                0 ? (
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
                    </View>

                    {/* Umtopfen */}
                    <View style={styles.actionCard}>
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
                                <ProgressFilledTrack
                                    style={styles.progressFillRepot}
                                />
                            </Progress>
                            {daysSinceRepotting !== undefined &&
                            plant.Days_until_repotting - daysSinceRepotting >
                                0 ? (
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
                </View>
            )}

            {/* Infos-Tab */}
            {detailTab === 'infos' && knownPlant && (
                <View style={styles.speciesInfoContainer}>
                    <Heading style={styles.speciesHeading}>
                        {knownPlant.species} (
                        {knownPlant.colloquial_german_name})
                    </Heading>
                    <Text style={styles.speciesDescription}>
                        {knownPlant.common_species_information}
                    </Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Pflege-Level</Text>
                        <View style={styles.valueWithIconRow}>
                            <Icons.star.Lib
                                name={Icons.star.name}
                                size={18}
                                color={colors.orange.yellow}
                            />
                            <Text style={styles.infoValue}>
                                {knownPlant.care_level} / 5
                            </Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Raumposition</Text>
                        <Text style={styles.infoValue}>
                            {knownPlant.room_position}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Pflanzenerde</Text>
                        <Text style={styles.infoValue}>
                            {knownPlant.soil_type}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Luftfeuchtigkeit</Text>
                        <Text style={styles.infoValue}>
                            {knownPlant.humidity_level}
                        </Text>
                    </View>
                </View>
            )}

            {/* Krankheiten-Tab */}
            {detailTab === 'disease' && knownDisease ? (
                <View style={styles.speciesInfoContainer}>
                    <Heading style={styles.speciesHeading}>
                        {knownDisease.diseaseName} (
                        {knownDisease.colloquial_german_name})
                    </Heading>
                    <Text style={styles.speciesDescription}>
                        {knownDisease.common_disease_information}
                    </Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Symptome</Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.symptoms}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Grund / Entstehung</Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.cause}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>
                            Natürliche Behandlung
                        </Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.organic_treatment}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>
                            Chemische Behandlung
                        </Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.chemical_treatment}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Ausbreitungsrisiko</Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.spread_risk}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Prävention</Text>
                        <Text style={styles.infoValue}>
                            {knownDisease.prevention}
                        </Text>
                    </View>

                    {/* Pflanze wieder auf gesund setzen */}
                    <View style={styles.bottomButtons}>
                        <Pressable
                            style={styles.saveBtn}
                            onPress={() => setShowCureDialog(true)}
                        >
                            <Icons.heartbeat.Lib
                                name={Icons.heartbeat.name}
                                size={22}
                                color={colors.background.white}
                            />

                            <Text style={styles.saveBtnText}>
                                {plant.nickName} ist wieder gesund
                            </Text>
                        </Pressable>
                    </View>
                </View>
            ) : (
                detailTab === 'disease' && (
                    <View style={styles.speciesInfoContainer}>
                        <Heading style={styles.speciesHeading}>
                            {plant.nickName} ist gesund!
                        </Heading>

                        <Image
                            source={require('@/assets/images/ani/Flocke.gif')}
                            alt="Leafling"
                            style={styles.tamagotchiImage}
                            contentFit="contain"
                        />

                        <Link
                            href={{
                                pathname: '/camera/diagnosisCameraScreen',
                                params: { selectedPlantId: plant.id },
                            }}
                            push
                            asChild
                        >
                            <Pressable style={styles.scanBtn}>
                                <Icons.stethoscope.Lib
                                    name={Icons.stethoscope.name}
                                    size={22}
                                    color={colors.text.secondary}
                                />

                                <Text style={styles.scanBtnText}>
                                    Krankheit scannen
                                </Text>
                            </Pressable>
                        </Link>
                    </View>
                )
            )}

            {/* Allgemeine Infos */}
            <View
                style={[
                    styles.infoContainer,
                    { paddingBottom: insets.bottom + 20 },
                ]}
            >
                <View style={styles.infoCard}>
                    <Icons.calendarMonthOutline.Lib
                        name={Icons.calendarMonthOutline.name}
                        size={20}
                        color={colors.text.main}
                    />
                    <Text>Alter</Text>
                    <Text style={{ fontSize: 15 }}>
                        {calculatePlantAge(plant)} Tage
                    </Text>
                </View>
                <View style={styles.infoCard}>
                    <Icons.droplet.Lib
                        name={Icons.droplet.name}
                        size={20}
                        color={colors.blue.blue}
                    />
                    <Text>Gegossen</Text>
                    <Text style={{ fontSize: 15 }}>
                        vor {calculateLastWatered(plant)} Tage
                    </Text>
                </View>
                <View style={styles.infoCard}>
                    <Icons.apple.Lib
                        name={Icons.apple.name}
                        size={20}
                        color={colors.green.success700}
                    />
                    <Text>Gedüngt</Text>
                    <Text style={{ fontSize: 15 }}>
                        vor {calculateLastFertilised(plant)} Tage
                    </Text>
                </View>
                <View style={styles.infoCard}>
                    <Icons.pot.Lib
                        name={Icons.pot.name}
                        size={20}
                        color={colors.error.brown}
                    />
                    <Text>Umgetopft</Text>
                    <Text style={{ fontSize: 15 }}>
                        vor {calculateLastRepotted(plant)} Tage
                    </Text>
                </View>
            </View>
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
    image: {
        width: 200, // match preferredItemWidth exactly
        height: 200, // explicit height — this is what was missing
        borderRadius: 12, // optional, matches the card feel
        backgroundColor: '#0553',
    },
    dotContainer: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: colors.text.blueGray, // Inaktiver Punkt
    },
    dotActive: {
        backgroundColor: colors.green.success700, // Aktiver Punkt
        width: 6,
        height: 6,
    },

    // Interaktion Sektion
    interactContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
    },
    interactButton: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderRadius: 10,
        width: 100,
        height: 75,
    },

    // Tabs
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: colors.green.detailA,
        borderRadius: 14,
        padding: 4,
        marginVertical: 16,
    },

    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
    },

    activeTab: {
        backgroundColor: '#FFFFFF',

        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,

        elevation: 2,
    },

    // Sektion Species-Infos
    speciesInfoContainer: {
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 14,
        marginBottom: 14,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 2,
    },
    speciesHeading: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
        textAlign: 'left',
        alignSelf: 'center',
        marginBottom: 2,
    },
    speciesDescription: {
        fontSize: 14,
        color: colors.text.secondary,
        lineHeight: 20,
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#F2F4F5',
        width: '100%',
    },
    infoLabel: {
        fontSize: 12,
        color: colors.text.secondary,
        fontWeight: '500',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 13,
        color: colors.text.main,
        fontWeight: '600',
        lineHeight: 19,
    },

    tamagotchiImage: {
        width: 180,
        height: 180,
        marginBottom: 5,
        alignSelf: 'center',
    },

    // Sektion Karten Gießen, Düngen, Umtopfen
    actionCard: {
        backgroundColor: colors.green.lightGreen,
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: colors.green.detailA,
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

    // Sektion allgemeine Infos
    infoContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12,
        marginTop: 10,
    },
    infoCard: {
        width: '48%',
        padding: 14,
        flexDirection: 'column',
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 16,
        gap: 4,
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
    editBtn: {
        width: 35,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100,
        backgroundColor: colors.background.white,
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

    // Speichern Button
    bottomButtons: {
        gap: 10,
        marginTop: 10,
    },
    scanBtn: {
        backgroundColor: colors.error.error100,
        padding: 16,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        width: '100%',
        borderWidth: 1,
        borderColor: colors.error.error50,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    scanBtnText: {
        color: colors.text.main,
        fontWeight: '600',
        fontSize: 15,
    },
    saveBtn: {
        backgroundColor: colors.green.success700,
        padding: 18,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    saveBtnText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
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

    healthyContainer: {
        paddingHorizontal: 4,
        marginBottom: 20,
        gap: 12,
    },
    healthyHeading: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    scanDiseaseBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: '#E2E8F0', // Subtiler Grauton für den Rahmen
        borderRadius: 16,
        padding: 16,
        gap: 10,
        width: '100%', // Nutzt die volle Breite

        // Optionaler leichter Schatten für den Card-Look
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    scanDiseaseBtnText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text.main,
    },

    valueWithIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
});
