import React, { useEffect, useState, useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CreateHouseholdModal } from '../../components/ownComponents/createHouseHoldDialog';
import { JoinHouseholdModal } from '../../components/ownComponents/joinHouseHoldDialog';
import { LeaveHouseholdModal } from '../../components/ownComponents/leaveHouseHoldDialog';
import { UserManagementDialog } from '../../components/ownComponents/userManagementDialog';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';
import { UserService } from '../../services/users/userService';
import HouseholdsScreen from '../households';
import { HouseholdService } from '../../services/households/householdService';
import { useFocusEffect } from '@react-navigation/native';
import { ACHIEVEMENTS } from '../../services/achievements/achievementTypes';
import {
    collection,
    getDocs,
    query,
    where,
    getFirestore,
} from '@react-native-firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const db = getFirestore();

export default function SettingScreen() {
    const insets = useSafeAreaInsets();
    const { user, logout } = useAuth();
    const [showHouseholds, setShowHouseholds] = useState(false);
    const [showHouseholdModal, setShowHouseholdModal] = useState(false);
    const [showCreateHouseholdModal, setShowCreateHouseholdModal] =
        useState(false);
    const [showLeaveHouseholdModal, setShowLeaveHouseholdModal] =
        useState(false);
    const [showUserManagementModal, setShowUserManagementModal] =
        useState(false);
    const [userName, setUserName] = useState('Laden...');
    const [userHouseholds, setUserHouseholds] = useState<any[]>([]);
    const [loadingHouseholds, setLoadingHouseholds] = useState(false);
    const [expandedHouseholdId, setExpandedHouseholdId] = useState<
        string | null
    >(null);
    const [usernames, setUsernames] = useState<{ [userId: string]: string }>(
        {},
    );
    const [currentHousehold, setCurrentHousehold] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [householdAchievements, setHouseholdAchievements] = useState<any[]>(
        [],
    );

    const loadHouseholds = async () => {
        if (!user?.uid) return;

        setLoadingHouseholds(true);
        try {
            const households = await HouseholdService.getHouseholdsByUserId(
                user.uid,
            );
            setUserHouseholds(households);

            // Alle User-IDs aus allen Haushalten sammeln
            const allMemberIds = households.flatMap((h) => h.members || []);
            // Usernamen laden
            const usernamesMap = await loadUsernames(allMemberIds);
            setUsernames(usernamesMap);
        } catch (error) {
            console.error('Fehler beim Laden der Haushalte:', error);
        } finally {
            setLoadingHouseholds(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                // Aktuellen Haushalt laden
                const current = await HouseholdService.getCurrentHousehold();
                setCurrentHousehold(current);

                // Haushaltsliste neu laden
                if (user?.uid) {
                    await loadHouseholds();
                }
            };
            loadData();
        }, [user?.uid]),
    );

    useFocusEffect(
        useCallback(() => {
            const loadAchievements = async () => {
                if (!currentHousehold?.id) return;

                const achievementsRef = collection(db, 'householdAchievements');
                const q = query(
                    achievementsRef,
                    where('householdId', '==', currentHousehold.id),
                );
                const querySnapshot = await getDocs(q);
                const achievements = querySnapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setHouseholdAchievements(achievements);
            };

            loadAchievements();
        }, [currentHousehold?.id]),
    );

    // Funktion, um Usernamen für eine Liste von User-IDs zu laden
    const loadUsernames = async (userIds: string[]) => {
        const usernames: { [userId: string]: string } = {};
        for (const userId of userIds) {
            try {
                const profile = await UserService.getUserProfile(userId);
                usernames[userId] = profile?.username || userId;
            } catch (error) {
                console.error(
                    `Fehler beim Laden des Usernamens für ${userId}:`,
                    error,
                );
                usernames[userId] = userId;
            }
        }
        return usernames;
    };

    // username aus firestore laden
    useEffect(() => {
        const loadName = async () => {
            if (user?.uid) {
                try {
                    const profile = await UserService.getUserProfile(user.uid);
                    if (profile?.username) {
                        setUserName(profile.username);
                    } else {
                        setUserName('User');
                    }
                } catch (error) {
                    console.error('Fehler beim Laden des Namens:', error);
                    setUserName('User');
                }
            }
        };

        loadName();
    }, [user, showUserManagementModal]); // Lädt neu, wenn das Modal geschlossen wird

    useEffect(() => {
        if (user?.uid) {
            loadHouseholds();
        }
    }, [user?.uid]);

    if (showHouseholds) {
        return <HouseholdsScreen onBack={() => setShowHouseholds(false)} />;
    }

    const AchievementCard = ({
        title,
        desc,
        icon,
        isUnlocked,
    }: {
        title: string;
        desc: string;
        icon: any;
        isUnlocked: boolean;
    }) => (
        <View
            style={[
                styles.achievementCard,
                !isUnlocked && { opacity: 0.6 }, // Gesperrte Achievements leicht transparent
            ]}
        >
            <View style={styles.achievementIconWrapper}>
                <Icons.leaf.Lib
                    name={icon as any}
                    size={24}
                    color={
                        isUnlocked
                            ? colors.green.success700
                            : colors.green.detailA
                    }
                />
            </View>
            <ThemedText style={styles.achievementTitle}>{title}</ThemedText>
            <ThemedText style={styles.achievementDesc}>{desc}</ThemedText>
        </View>
    );

    return (
        <ThemedView style={[styles.container]}>
            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: Math.max(insets.bottom, 20) }, // Nutzt iOS Insets oder einen Standard-Abstand
                ]}
            >
                {/* Profil Karte */}
                <View style={styles.profileCard}>
                    <View style={styles.profileHeader}>
                        <View style={styles.avatarCircle}>
                            <Icons.leaf.Lib
                                name={Icons.leaf.name}
                                size={30}
                                color={colors.green.success700}
                            />
                        </View>

                        <View style={styles.profileInfo}>
                            <ThemedText
                                style={styles.userName}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {userName}
                            </ThemedText>
                            {/* Edit Button macht das Modal sichtbar */}
                            <Pressable
                                onPress={() => setShowUserManagementModal(true)}
                                style={styles.editButton}
                            >
                                <Icons.penToSquare.Lib
                                    name="pen-to-square"
                                    size={16}
                                    color={colors.green.success700}
                                />
                                <ThemedText style={styles.editButtonText}>
                                    Editieren
                                </ThemedText>
                            </Pressable>
                        </View>
                    </View>

                    {/* Abmelden Button */}
                    <Pressable
                        style={styles.logoutButtonInline}
                        onPress={logout}
                    >
                        <Icons.magnifyScan.Lib
                            name="logout"
                            size={18}
                            color={colors.error.red}
                        />
                        <ThemedText style={styles.logoutButtonText}>
                            Abmelden
                        </ThemedText>
                    </Pressable>
                </View>

                {/* Haushalte */}
                <ThemedText style={styles.sectionTitle}>Haushalte</ThemedText>
                <View style={styles.actionButtonsRow}>
                    <Pressable
                        style={styles.smallActionBtn}
                        onPress={() => setShowHouseholdModal(true)}
                    >
                        <Icons.login.Lib
                            name="login"
                            size={16}
                            color={colors.text.main}
                        />
                        <ThemedText style={styles.smallActionBtnText}>
                            Beitreten
                        </ThemedText>
                    </Pressable>
                    <Pressable
                        style={[
                            styles.smallActionBtn,
                            { backgroundColor: colors.green.success700 },
                        ]}
                        onPress={() => setShowCreateHouseholdModal(true)}
                    >
                        <Icons.plus.Lib
                            name="plus"
                            size={16}
                            color={colors.background.white}
                        />
                        <ThemedText
                            style={[
                                styles.smallActionBtnText,
                                { color: colors.background.white },
                            ]}
                        >
                            Erstellen
                        </ThemedText>
                    </Pressable>
                    <Pressable
                        style={[
                            styles.smallActionBtn,
                            { backgroundColor: colors.background.white },
                        ]}
                        onPress={() => setShowLeaveHouseholdModal(true)}
                    >
                        <Icons.magnifyScan.Lib
                            name="logout"
                            size={18}
                            color={colors.error.red}
                        />
                        <ThemedText
                            style={[
                                styles.smallActionBtnText,
                                { color: colors.error.red },
                            ]}
                        >
                            Verlassen
                        </ThemedText>
                    </Pressable>
                </View>

                {/* Liste der Haushalte */}
                {loadingHouseholds ? (
                    <ThemedText style={styles.loadingText}>
                        Lade Haushalte...
                    </ThemedText>
                ) : userHouseholds.length > 0 ? (
                    <View style={styles.householdList}>
                        {userHouseholds.map((household) => (
                            <View
                                key={household.household_id}
                                style={[
                                    styles.householdItem,
                                    currentHousehold?.id ===
                                        household.household_id &&
                                        styles.currentHouseholdItem,
                                ]}
                            >
                                {/* Haushaltsheader (klickbar zum Ausklappen) */}
                                <Pressable
                                    style={styles.householdHeader}
                                    onPress={() => {
                                        setExpandedHouseholdId(
                                            expandedHouseholdId ===
                                                household.household_id
                                                ? null
                                                : household.household_id,
                                        );
                                    }}
                                >
                                    <View style={styles.householdInfo}>
                                        <ThemedText
                                            style={styles.householdName}
                                        >
                                            {household.household_name ||
                                                'Unbenannter Haushalt'}
                                        </ThemedText>
                                        <ThemedText style={styles.householdId}>
                                            ID: {household.household_id}
                                        </ThemedText>
                                    </View>
                                    <View style={styles.householdActions}>
                                        <ThemedText
                                            style={styles.householdMembersText}
                                        >
                                            {household.members?.length || 0}{' '}
                                            {(household.members?.length ||
                                                0) === 1
                                                ? 'Mitglied'
                                                : 'Mitglieder'}
                                        </ThemedText>
                                        <Icons.droplet.Lib
                                            name={
                                                expandedHouseholdId ===
                                                household.household_id
                                                    ? 'chevron-up'
                                                    : 'chevron-down'
                                            }
                                            size={20}
                                            color={colors.text.secondary}
                                        />
                                    </View>
                                </Pressable>

                                {/* Ausgeklappte Mitgliederliste */}
                                {expandedHouseholdId ===
                                    household.household_id && (
                                    <View style={styles.membersList}>
                                        {household.members?.map(
                                            (memberId: string) => (
                                                <View
                                                    key={memberId}
                                                    style={styles.memberItem}
                                                >
                                                    <ThemedText
                                                        style={
                                                            styles.memberName
                                                        }
                                                    >
                                                        {usernames[memberId] ||
                                                            memberId}
                                                    </ThemedText>
                                                </View>
                                            ),
                                        )}
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>
                ) : (
                    <ThemedText style={styles.emptyText}>
                        Du bist in keinem Haushalt. Erstelle oder trete einem
                        bei!
                    </ThemedText>
                )}

                {/* Achievements Header */}
                <View style={styles.sectionHeaderRow}>
                    <ThemedText style={styles.sectionTitle}>
                        Achievements
                    </ThemedText>
                    <ThemedText style={styles.statsText}>
                        {householdAchievements.length}/
                        {Object.keys(ACHIEVEMENTS).length} freigeschaltet
                    </ThemedText>
                </View>

                {/* Achievements Grid */}
                <View style={styles.achievementsGrid}>
                    {Object.values(ACHIEVEMENTS).map((achievement) => {
                        const isUnlocked = householdAchievements.some(
                            (a) => a.type === achievement.id && a.unlocked,
                        );
                        return (
                            <AchievementCard
                                key={achievement.id}
                                title={achievement.title}
                                desc={achievement.desc}
                                icon={achievement.icon}
                                isUnlocked={isUnlocked}
                            />
                        );
                    })}
                </View>
            </ScrollView>

            <JoinHouseholdModal
                isVisible={showHouseholdModal}
                onClose={async () => {
                    setShowHouseholdModal(false);
                    await loadHouseholds();
                }}
                userId={user?.uid || ''}
            />

            <CreateHouseholdModal
                isVisible={showCreateHouseholdModal}
                onClose={async () => {
                    setShowCreateHouseholdModal(false);
                    await loadHouseholds();
                }}
                userId={user?.uid || ''}
            />

            <LeaveHouseholdModal
                isVisible={showLeaveHouseholdModal}
                onClose={async () => {
                    setShowLeaveHouseholdModal(false);
                    await loadHouseholds();
                }}
                userId={user?.uid}
            />

            <UserManagementDialog
                isVisible={showUserManagementModal}
                onClose={() => setShowUserManagementModal(false)}
                userId={user?.uid || ''}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 25,
        color: colors.text.main,
    },
    profileCard: {
        backgroundColor: colors.background.white,
        borderRadius: 25,
        padding: 20,
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOpacity: 0.05,
        shadowRadius: 10,
        marginBottom: 30,
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        width: '100%',
    },
    avatarCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.background.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.green.detailA,
    },
    profileInfo: {
        marginLeft: 20,
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text.main,
        flex: 1,
        marginRight: 10,
    },
    editButton: {
        backgroundColor: colors.background.background,
        padding: 10,
        borderRadius: 15,
        borderColor: colors.green.detailA,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        elevation: 2,
        shadowColor: colors.green.success300,
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    editButtonText: {
        color: colors.green.success700,
        fontWeight: '600',
        fontSize: 14,
    },
    memberSince: {
        fontSize: 14,
        color: colors.text.secondary,
        marginTop: 4,
    },
    logoutButtonInline: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: colors.error.error100,
        backgroundColor: colors.error.error0,
        gap: 8,
    },
    logoutButtonText: {
        color: colors.error.red,
        fontWeight: '600',
        fontSize: 16,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    actionButtonsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    smallActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        gap: 4,
        marginBottom: 12,
        marginTop: 12,
    },
    smallActionBtnText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.text.main,
    },
    statsText: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    achievementsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 12,
    },
    achievementCard: {
        backgroundColor: colors.background.background,
        width: '48%',
        borderRadius: 20,
        padding: 15,
        minHeight: 120,
    },
    achievementIconWrapper: {
        marginBottom: 10,
    },
    achievementTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.text.main,
        marginBottom: 4,
    },
    achievementDesc: {
        fontSize: 11,
        color: colors.text.secondary,
        lineHeight: 14,
    },
    householdList: {
        marginBottom: 20,
        gap: 10,
    },
    householdItem: {
        backgroundColor: colors.background.white,
        borderRadius: 15,
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.green.detailA,
        overflow: 'hidden',
        flexDirection: 'column',
    },
    currentHouseholdItem: {
        borderLeftWidth: 4,
        borderLeftColor: colors.green.success700,
        backgroundColor: colors.green.lightGreen,
    },
    householdInfo: {
        flex: 1,
    },
    householdName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text.main,
    },
    householdId: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    householdMembers: {
        fontSize: 14,
        color: colors.text.secondary,
    },
    loadingText: {
        textAlign: 'center',
        color: colors.text.secondary,
        marginVertical: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: colors.text.secondary,
        marginVertical: 10,
    },
    householdHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },

    householdActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    householdMembersText: {
        fontSize: 14,
        color: colors.text.secondary,
    },
    membersList: {
        paddingHorizontal: 15,
        paddingBottom: 15,
        paddingTop: 12,
        backgroundColor: colors.background.white,
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 8,
        width: '100%',
    },
    memberItem: {
        backgroundColor: colors.background.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderColor: colors.green.detailA,
    },
    memberName: {
        fontSize: 14,
        color: colors.text.main,
    },
});
