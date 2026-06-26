import React, { useEffect, useState } from 'react';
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

export default function SettingScreen() {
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

    if (showHouseholds) {
        return <HouseholdsScreen onBack={() => setShowHouseholds(false)} />;
    }

    const AchievementCard = ({
        title,
        desc,
        icon,
    }: {
        title: string;
        desc: string;
        icon: any;
    }) => (
        <View style={styles.achievementCard}>
            <View style={styles.achievementIconWrapper}>
                <Icons.leaf.Lib
                    name={icon as any}
                    size={24}
                    color={colors.green.success700}
                    style={{ opacity: 0.3 }}
                />
            </View>
            <ThemedText style={styles.achievementTitle}>{title}</ThemedText>
            <ThemedText style={styles.achievementDesc}>{desc}</ThemedText>
        </View>
    );

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Profil Karte */}
                <View style={styles.profileCard}>
                    <View style={styles.profileHeader}>
                        <View style={styles.avatarCircle}>
                            <Icons.leaf.Lib
                                name={Icons.leaf.name}
                                size={40}
                                color={colors.green.success700}
                            />
                        </View>

                        <View style={styles.profileInfo}>
                            <View style={styles.nameRow}>
                                <ThemedText style={styles.userName}>
                                    {userName}
                                </ThemedText>
                                {/* Edit Button macht das Modal sichtbar */}
                                <Pressable
                                    onPress={() =>
                                        setShowUserManagementModal(true)
                                    }
                                    style={styles.editButton}
                                >
                                    <Icons.penToSquare.Lib
                                        name="pen-to-square"
                                        size={16}
                                        color={colors.text.secondary}
                                    />
                                </Pressable>
                            </View>
                            <ThemedText style={styles.memberSince}>
                                Mitglied seit 14.5.2026
                            </ThemedText>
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

                {/* Haushalte*/}
                <View style={styles.sectionHeaderRow}>
                    <ThemedText style={styles.sectionTitle}>
                        Haushalte
                    </ThemedText>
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
                                { backgroundColor: colors.green.success700 },
                            ]}
                            onPress={() => setShowLeaveHouseholdModal(true)}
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
                                Verlassen
                            </ThemedText>
                        </Pressable>
                    </View>
                </View>

                {/* Achievements Header */}
                <View style={styles.sectionHeaderRow}>
                    <ThemedText style={styles.sectionTitle}>
                        Achievements
                    </ThemedText>
                    <ThemedText style={styles.statsText}>
                        0/4 freigeschaltet
                    </ThemedText>
                </View>

                {/* Achievements */}
                <View style={styles.achievementsGrid}>
                    <AchievementCard
                        title="Erste Pflanze"
                        desc="Füge deine erste Pflanze hinzu"
                        icon="seedling"
                    />
                    <AchievementCard
                        title="Kleines Grün"
                        desc="5 Pflanzen in der Sammlung"
                        icon="leaf"
                    />
                    <AchievementCard
                        title="Gartenliebe"
                        desc="10 Pflanzen gleichzeitig"
                        icon="leaf"
                    />
                    <AchievementCard
                        title="Aufsteiger"
                        desc="Eine Pflanze auf Level 5 bringen"
                        icon="star"
                    />
                </View>
            </ScrollView>

            <JoinHouseholdModal
                isVisible={showHouseholdModal}
                onClose={() => setShowHouseholdModal(false)}
                userId={user?.uid || ''}
            />

            <CreateHouseholdModal
                isVisible={showCreateHouseholdModal}
                onClose={() => setShowCreateHouseholdModal(false)}
                userId={user?.uid || ''}
            />

            <LeaveHouseholdModal
                isVisible={showLeaveHouseholdModal}
                onClose={() => setShowLeaveHouseholdModal(false)}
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
        marginBottom: 20,
    },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.background.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.green.detailA,
    },
    profileInfo: {
        marginLeft: 20,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    editButton: {
        padding: 8,
        marginLeft: 4,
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
});
