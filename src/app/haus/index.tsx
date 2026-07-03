import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    getDocs,
    getFirestore,
} from '@react-native-firebase/firestore';
import { Link, useFocusEffect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { ThemedText } from '../../components/themed-text';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';

import { Plant } from '../../database/types/Plants';
import { HouseholdService } from '../../services/households/householdService';
import { PlantService } from '../../services/plants/plantService';
import { UserService } from '../../services/users/userService';

import {
    calculateLastFertilised,
    calculateLastRepotted,
    calculateLastWatered,
} from '../../utils/calculatePlantInfos';
import {
    fertilizePlantById,
    repotPlantById,
    waterPlantById,
} from '../../utils/plantCare';

export default function HausScreen() {
    const { user } = useAuth();
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);
    const insets = useSafeAreaInsets();

    const [username, setUsername] = useState('Gärtner');

    const [plants, setPlants] = useState<Plant[]>([]);
    const [urgentPlants, setUrgentPlants] = useState<Plant[]>([]);
    const [sickPlants, setSickPlants] = useState<Plant[]>([]);

    const stats = {
        total: plants.length,
        needsAttention: urgentPlants.length,
        sick: sickPlants.length,
    };

    useEffect(() => {
        const fetchUsername = async () => {
            if (user?.uid) {
                try {
                    const userData = await UserService.getUserProfile(user.uid);
                    if (userData && userData.username) {
                        setUsername(userData.username);
                    }
                } catch (error) {
                    console.error('Konnte Usernamen nicht laden:', error);
                }
            }
        };

        fetchUsername();
    }, [user]);

    useEffect(() => {
        const checkHouseholdStatus = async () => {
            try {
                const userHouseholds =
                    await AsyncStorage.getItem('@userHouseholds');
                const currentHousehold =
                    await AsyncStorage.getItem('@currentHousehold');

                if (!userHouseholds && !currentHousehold) {
                    setShowHouseholdModal(true);
                    return;
                }

                // Falls @userHouseholds existiert prüfe alle Haushalte ob der jetzige User Mitglied ist, standartmäßig false
                if (userHouseholds) {
                    const db = getFirestore();
                    let isMemberOfAnyHousehold = false;

                    const housesSnapshot = await getDocs(
                        collection(db, 'houses'),
                    );
                    for (const houseDoc of housesSnapshot.docs) {
                        const householdData = houseDoc.data();
                        if (householdData?.members?.includes(user?.uid)) {
                            isMemberOfAnyHousehold = true;
                            break;
                        }
                    }

                    setShowHouseholdModal(!isMemberOfAnyHousehold);
                } else {
                    setShowHouseholdModal(true);
                }
            } catch (error) {
                console.error('Fehler in checkHouseholdStatus:', error);
                setShowHouseholdModal(true);
            }
        };
        checkHouseholdStatus();
    }, [user]);

    useFocusEffect(
        React.useCallback(() => {
            let unsubscribe: () => void;

            const loadPlants = async () => {
                const currentHouseholdId =
                    await HouseholdService.getCurrentHouseholdId();

                if (currentHouseholdId) {
                    unsubscribe = PlantService.observePlantsForHousehold(
                        currentHouseholdId,
                        (fetchedPlants) => {
                            setPlants(fetchedPlants);

                            const urgent = fetchedPlants.filter((p) => {
                                const daysSinceWatered =
                                    calculateLastWatered(p);
                                const daysSinceFertilised =
                                    calculateLastFertilised(p);
                                const daysSinceRepotted =
                                    calculateLastRepotted(p);

                                const needsWater =
                                    p.Days_until_watering - daysSinceWatered <=
                                    0;
                                const needsFertilizer =
                                    p.Days_until_fertilising -
                                        daysSinceFertilised <=
                                    0;
                                const needsRepotting =
                                    p.Days_until_repotting -
                                        daysSinceRepotted <=
                                    0;

                                return (
                                    needsWater ||
                                    needsFertilizer ||
                                    needsRepotting
                                );
                            });

                            const sickPlants = fetchedPlants.filter(
                                (p) => p.disease,
                            );

                            setUrgentPlants(urgent);
                            setSickPlants(sickPlants);
                        },
                    );
                } else {
                    // Falls gar kein Haushalt gesetzt ist, States zurücksetzen
                    setPlants([]);
                    setUrgentPlants([]);
                    setSickPlants([]);
                }
            };

            loadPlants();

            // Wird automatisch ausgeführt, sobald der User den Tab verlässt
            return () => {
                if (unsubscribe) {
                    unsubscribe();
                }
            };
        }, []),
    );

    const getOverdueText = (days: number) => {
        return days === 0 ? 'Heute fällig' : `${days} Tage überfällig`;
    };

    async function waterPlants(plants: Plant[]) {
        for (let index = 0; index < plants.length; index++) {
            await waterPlantById(plants[index]);
        }
    }

    async function handleMultipleTasks(
        plant: Plant,
        needsWater: boolean,
        needsFertilizer: boolean,
        needsRepotting: boolean,
    ) {
        try {
            if (needsWater) {
                await waterPlantById(plant);
            }
            if (needsFertilizer) {
                await fertilizePlantById(plant);
            }
            if (needsRepotting) {
                await repotPlantById(plant);
            }
        } catch (error) {
            console.error('Fehler beim Abhaken der Aufgabe:', error);
        }
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <ThemedText type="title" style={styles.greeting}>
                    Hallo {username}
                </ThemedText>
            </View>

            {/* Status Karten */}
            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <Icons.leaf.Lib
                            name="leaf"
                            size={20}
                            color={colors.green.success300}
                        />
                        <ThemedText style={styles.statNumber}>
                            {stats.total}
                        </ThemedText>
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen insgesamt
                    </ThemedText>
                </View>

                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <Icons.wilt.Lib
                            name={Icons.wilt.name}
                            size={26}
                            color={colors.orange.orange400}
                        />
                        <ThemedText style={styles.statNumber}>
                            {stats.needsAttention}
                        </ThemedText>
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen brauchen Pflege
                    </ThemedText>
                </View>

                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <Icons.sick.Lib
                            name={Icons.sick.name}
                            size={24}
                            color={colors.error.brown}
                        />
                        <ThemedText style={styles.statNumber}>
                            {stats.sick}
                        </ThemedText>
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen krank
                    </ThemedText>
                </View>
            </View>
            <View style={styles.separator} />

            {/* Aufgaben Bereich */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 80 },
                ]}
            >
                {/* Dringend */}
                <View
                    style={[
                        styles.sectionCard,
                        {
                            backgroundColor:
                                urgentPlants.length > 0
                                    ? colors.error.error0
                                    : colors.green.lightGreen,
                            borderColor:
                                urgentPlants.length > 0
                                    ? colors.error.error100
                                    : colors.green.detailA,
                        },
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <View style={styles.headerTitleGroup}>
                            {urgentPlants.length > 0 ? (
                                <Icons.warning.Lib
                                    name={Icons.warning.name}
                                    size={22}
                                    color={colors.error.red}
                                />
                            ) : (
                                <Icons.smile.Lib
                                    name="smile"
                                    size={20}
                                    color={colors.green.success700}
                                />
                            )}
                            <ThemedText
                                style={[
                                    styles.sectionTitle,
                                    {
                                        color:
                                            urgentPlants.length > 0
                                                ? colors.error.red
                                                : colors.green.success700,
                                    },
                                ]}
                            >
                                {urgentPlants.length > 0
                                    ? 'Dringend'
                                    : 'Alles versorgt'}
                            </ThemedText>
                        </View>

                        {urgentPlants.length > 0 && (
                            <Pressable
                                style={styles.waterAllBtn}
                                onPress={() => {
                                    waterPlants(urgentPlants);
                                }}
                            >
                                <Icons.watering.Lib
                                    name={Icons.watering.name}
                                    size={14}
                                    color={colors.blue.blue}
                                />
                                <ThemedText style={styles.waterAllBtnText}>
                                    Alle Gießen
                                </ThemedText>
                            </Pressable>
                        )}
                    </View>

                    {urgentPlants.length > 0 ? (
                        urgentPlants.map((plant) => {
                            //wie viele tage seit ...
                            const daysSinceWatered =
                                calculateLastWatered(plant);
                            const daysSinceFertilised =
                                calculateLastFertilised(plant);
                            const daysSinceRepotted =
                                calculateLastRepotted(plant);

                            //Überfällige Tage berechnen
                            const waterOverdue =
                                daysSinceWatered - plant.Days_until_watering;
                            const fertOverdue =
                                daysSinceFertilised -
                                plant.Days_until_fertilising;
                            const repotOverdue =
                                daysSinceRepotted - plant.Days_until_repotting;

                            //brauch pflanze jetzt pflege ja oder nein
                            const needsWater = waterOverdue >= 0;
                            const needsFertilizer = fertOverdue >= 0;
                            const needsRepotting = repotOverdue >= 0;

                            // Text zusammenbauen je nachdem, was fehlt
                            let dialog = [];
                            if (needsWater)
                                dialog.push(`Gießen ${waterOverdue} Tage`);
                            if (needsFertilizer)
                                dialog.push(`Düngen ${fertOverdue} Tage`);
                            if (needsRepotting)
                                dialog.push(`Umtopfen ${repotOverdue} Tage`);

                            return (
                                <Link
                                    key={plant.id}
                                    href={{
                                        pathname: '/plants/plantDetails',
                                        params: { plantId: plant.id },
                                    }}
                                    asChild
                                >
                                    <Pressable style={styles.taskItem}>
                                        <Image
                                            source={
                                                plant.cloudinaryLeafURL
                                                    ? {
                                                          uri: plant.cloudinaryLeafURL,
                                                      }
                                                    : require('../../../assets/images/userImages/plants/monstera.jpg')
                                            }
                                            style={styles.plantThumb}
                                        />
                                        <View style={styles.taskInfo}>
                                            {/* Gießen Zeile */}
                                            {needsWater && (
                                                <View
                                                    style={styles.taskDescRow}
                                                >
                                                    <View
                                                        style={{ marginTop: 2 }}
                                                    >
                                                        <Icons.droplet.Lib
                                                            name={
                                                                Icons.droplet
                                                                    .name
                                                            }
                                                            size={16}
                                                            color={
                                                                colors.blue.blue
                                                            }
                                                        />
                                                    </View>
                                                    <View
                                                        style={
                                                            styles.textWrapper
                                                        }
                                                    >
                                                        <Text>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDesc
                                                                }
                                                            >
                                                                Gießen •{' '}
                                                            </ThemedText>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDescRed
                                                                }
                                                            >
                                                                {getOverdueText(
                                                                    waterOverdue,
                                                                )}
                                                            </ThemedText>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}

                                            {/* Düngen Zeile */}
                                            {needsFertilizer && (
                                                <View
                                                    style={styles.taskDescRow}
                                                >
                                                    <View
                                                        style={{ marginTop: 2 }}
                                                    >
                                                        <Icons.apple.Lib
                                                            name={
                                                                Icons.apple.name
                                                            }
                                                            size={16}
                                                            color={
                                                                colors.green
                                                                    .success300
                                                            }
                                                        />
                                                    </View>
                                                    <View
                                                        style={
                                                            styles.textWrapper
                                                        }
                                                    >
                                                        <Text>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDesc
                                                                }
                                                            >
                                                                Düngen •{' '}
                                                            </ThemedText>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDescRed
                                                                }
                                                            >
                                                                {getOverdueText(
                                                                    fertOverdue,
                                                                )}
                                                            </ThemedText>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}

                                            {/* Umtopfen Zeile */}
                                            {needsRepotting && (
                                                <View
                                                    style={styles.taskDescRow}
                                                >
                                                    <View
                                                        style={{ marginTop: 2 }}
                                                    >
                                                        <Icons.pot.Lib
                                                            name={
                                                                Icons.pot.name
                                                            }
                                                            size={18}
                                                            color={
                                                                colors.error
                                                                    .brown
                                                            }
                                                        />
                                                    </View>
                                                    <View
                                                        style={
                                                            styles.textWrapper
                                                        }
                                                    >
                                                        <Text>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDesc
                                                                }
                                                            >
                                                                Umtopfen •{' '}
                                                            </ThemedText>
                                                            <ThemedText
                                                                style={
                                                                    styles.taskDescRed
                                                                }
                                                            >
                                                                {getOverdueText(
                                                                    repotOverdue,
                                                                )}
                                                            </ThemedText>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}
                                        </View>

                                        {/* Check Button */}
                                        <Pressable
                                            style={styles.singleBtn}
                                            onPress={(e) => {
                                                handleMultipleTasks(
                                                    plant,
                                                    needsWater,
                                                    needsFertilizer,
                                                    needsRepotting,
                                                );
                                            }}
                                        >
                                            <Icons.check.Lib
                                                name={Icons.check.name}
                                                size={30}
                                                color={colors.green.success300}
                                            />
                                        </Pressable>
                                    </Pressable>
                                </Link>
                            );
                        })
                    ) : (
                        <ThemedText
                            style={{
                                color: colors.text.secondary,
                                marginTop: 10,
                            }}
                        >
                            Alles im grünen Bereich! Deine Pflanzen sind
                            versorgt.
                        </ThemedText>
                    )}
                </View>
            </ScrollView>

            {/* Haushalts Dialog Pop up */}
            {showHouseholdModal && (
                <HouseholdModal
                    isVisible={showHouseholdModal}
                    onClose={() => setShowHouseholdModal(false)}
                    userId={user?.uid || ''}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    statsRow: {
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    statCard: {
        backgroundColor: colors.background.background,
        width: '31%',
        padding: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    statNumber: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 10,
        color: colors.text.secondary,
        lineHeight: 12,
    },
    sectionCard: {
        backgroundColor: colors.background.white,
        borderRadius: 25,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.green.detailA,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    headerTitleGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    waterAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.blue.pastelBlue,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    waterAllBtnText: {
        color: colors.blue.blue,
        fontWeight: 'bold',
        fontSize: 14,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        padding: 12,
        borderRadius: 15,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: colors.error.error100,
    },
    plantThumb: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    taskInfo: {
        flex: 1,
        marginLeft: 12,
        gap: 4,
    },
    taskDescRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 4,
    },
    textWrapper: {
        flex: 1,
        marginLeft: 6,
    },
    taskDesc: {
        fontSize: 13,
        color: colors.text.main,
        fontWeight: '500',
    },
    taskDescRed: {
        fontSize: 13,
        color: colors.error.red,
        fontWeight: 'bold',
    },
    singleBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    customHeader: {
        height: 100,
        paddingTop: 50,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.background,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.green.success700,
    },
    separator: {
        height: 1,
        backgroundColor: colors.green.detailA,
        marginHorizontal: 20,
        marginBottom: 10,
    },
});
