import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    getDocs,
    getFirestore,
} from '@react-native-firebase/firestore';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HouseholdModal } from '../../components/ownComponents/houseHoldDialog';
import { ThemedText } from '../../components/themed-text';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';

export default function HausScreen() {
    const { user } = useAuth();
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);
    const insets = useSafeAreaInsets();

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

    // Beispieldaten ersmtal
    const stats = {
        total: 5,
        needsAttention: 2,
        sick: 2,
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
            {/* Begrüßung */}
            <View style={styles.header}>
                <ThemedText type="title" style={styles.greeting}>
                    Guten Tag!
                </ThemedText>
            </View>

            {/* Stat-Karten Reihe */}
            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <ThemedText style={styles.statNumber}>
                            {stats.total}
                        </ThemedText>
                        <Icons.leaf.Lib
                            name="leaf"
                            size={24}
                            color={colors.green.success300}
                        />
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen insgesamt
                    </ThemedText>
                </View>

                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <ThemedText style={styles.statNumber}>
                            {stats.needsAttention}
                        </ThemedText>
                        <Icons.waterAlert.Lib
                            name={Icons.waterAlert.name}
                            size={24}
                            color={colors.error.red}
                        />
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen brauchen Aufmerksamkeit
                    </ThemedText>
                </View>

                <View style={styles.statCard}>
                    <View style={styles.statHeader}>
                        <ThemedText style={styles.statNumber}>
                            {stats.sick}
                        </ThemedText>
                        <Icons.sick.Lib
                            name={Icons.sick.name}
                            size={24}
                            color={colors.text.main}
                        />
                    </View>
                    <ThemedText style={styles.statLabel}>
                        Pflanzen krank
                    </ThemedText>
                </View>
            </View>
            <View style={styles.separator} />

            {/* Scrollbarer Aufgaben-Bereich */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 80 },
                ]}
            >
                {/* Dringend Sektion */}
                <View
                    style={[
                        styles.sectionCard,
                        {
                            backgroundColor: colors.error.error0,
                            borderColor: colors.error.error100,
                        },
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <Icons.waterAlert.Lib
                            name={Icons.waterAlert.name}
                            size={20}
                            color={colors.error.red}
                        />
                        <ThemedText
                            style={[
                                styles.sectionTitle,
                                { color: colors.error.red },
                            ]}
                        >
                            Dringend
                        </ThemedText>
                    </View>

                    {/* Task Item */}
                    <View style={styles.taskItem}>
                        <Image
                            source={require('../../../assets/images/userImages/plants/monstera.jpg')}
                            style={styles.plantThumb}
                        />
                        <View style={styles.taskInfo}>
                            <ThemedText style={styles.plantName}>
                                Monstera Deliciosa
                            </ThemedText>
                            <View style={styles.taskDescRow}>
                                <Icons.droplet.Lib
                                    name={Icons.droplet.name}
                                    size={12}
                                    color={colors.text.secondary}
                                />
                                <ThemedText style={styles.taskDesc}>
                                    {' '}
                                    Gießen •{' '}
                                    <ThemedText
                                        style={{
                                            color: colors.error.red,
                                            fontSize: 12,
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        2 Tage überfällig
                                    </ThemedText>
                                </ThemedText>
                            </View>
                        </View>
                        {/* <Icons.plus.Lib
                            name={Icons.plus.name}
                            size={24}
                            color={colors.green.success300}
                        /> */}
                    </View>
                </View>

                <View>
                    <Text style={styles.title}>Sorry!</Text>
                    <Text style={styles.subtitle}>Hier bauen wir noch!</Text>
                    <View style={styles.gifWrapper}>
                        <Image
                            source={require('../../../assets/images/ani/test.gif')}
                            style={styles.gifStyle}
                        />
                    </View>
                </View>

                <View>
                    <Link
                        href={{
                            pathname: '/plants/plantDetails',
                            params: {plantId: 'AAiSi4PCFzfG84PpI381'},
                        }}
                        push
                        asChild
                    >

                        <Pressable
                            style={styles.sectionCard}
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

                {/* Anstehende Aufgaben Sektion */}
                {/* <View style={styles.sectionCard}>
                    <ThemedText style={styles.sectionTitle}>
                        Anstehende Aufgaben
                    </ThemedText>

                    <View style={styles.taskItem}>
                        <Image
                            source={require('../../../assets/images/userImages/plants/efeutute.jpg')}
                            style={styles.plantThumb}
                        />
                        <View style={styles.taskInfo}>
                            <ThemedText style={styles.plantName}>
                                Efeutute
                            </ThemedText>
                            <View style={styles.taskDescRow}>
                                <Icons.droplet.Lib
                                    name={Icons.droplet.name}
                                    size={12}
                                    color="#666"
                                />
                                <ThemedText style={styles.taskDesc}>
                                    {' '}
                                    Gießen • Heute
                                </ThemedText>
                            </View>
                        </View>
                        <Icons.plus.Lib
                            name={Icons.plus.name}
                            size={24}
                            color="#CCC"
                        />
                    </View>
                </View> */}
            </ScrollView>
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
        gap: 8,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        padding: 10,
        borderRadius: 15,
        marginBottom: 10,
    },
    plantThumb: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    taskInfo: {
        flex: 1,
        marginLeft: 12,
    },
    plantName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    taskDesc: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    taskDescRow: {
        flexDirection: 'row',
        alignItems: 'center',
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
    content: {
        paddingHorizontal: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.text.main,
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: colors.text.secondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    gifWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    gifStyle: {
        width: 100,
        height: 100,
    },
});
