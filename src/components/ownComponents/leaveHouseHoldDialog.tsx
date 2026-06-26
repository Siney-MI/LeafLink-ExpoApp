import { Household } from '@/database/types/Households';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    deleteDoc,
    doc,
    FieldValue,
    getDocs,
    getFirestore,
    query,
    setDoc,
    where,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../../constants/colors';
import { HouseholdService } from '../../services/households/householdService';

interface Props {
    isVisible: boolean;
    onClose: () => void;
    userId: string;
}

export const LeaveHouseholdModal = ({ isVisible, onClose, userId }: Props) => {
    const [currentHouseholdData, setCurrentHouseholdData] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [allHouseholds, setAllHouseholds] = useState<
        { id: string; name: string }[]
    >([]);
    const [selectedHouseholdBeforeLeave, setSelectedHouseholdBeforeLeave] =
        useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const db = getFirestore();

    useEffect(() => {
        if (isVisible) {
            loadHouseholdData();
        }
    }, [isVisible]);

    const getHouseholdNameById = async (householdId: string) => {
        try {
            const q = query(
                collection(db, 'houses'),
                where('household_id', '==', householdId),
            );
            const querySnapshot = await getDocs(q);
            const houseDoc = querySnapshot.docs[0];
            if (houseDoc && houseDoc.exists()) {
                const data = houseDoc.data();
                return String(data?.household_name || '');
            }
        } catch (error) {
            console.error('Fehler beim Laden des Haushaltsnamens:', error);
        }
        return '';
    };

    const deletePlantsForHousehold = async (householdId: string) => {
        try {
            const plantsQuery = query(
                collection(db, 'Plants'),
                where('householdId', '==', householdId),
            );
            const plantSnapshot = await getDocs(plantsQuery);
            const deletePromises = plantSnapshot.docs.map((plantDoc) =>
                deleteDoc(doc(db, 'Plants', plantDoc.id)),
            );
            await Promise.all(deletePromises);
        } catch (error) {
            console.error(
                'Fehler beim Löschen der Pflanzen für Haushalt:',
                householdId,
                error,
            );
        }
    };

    const loadHouseholdData = async () => {
        try {
            let current = await HouseholdService.getCurrentHousehold();
            if (current && !current.name) {
                const name = await getHouseholdNameById(current.id);
                current = { ...current, name };
            }
            setCurrentHouseholdData(current);

            const households = await getLocalHouseholds();
            setAllHouseholds(households);
            setSelectedHouseholdBeforeLeave(null);
        } catch (error) {
            console.error('Fehler beim Laden der Haushalte:', error);
        }
    };

    const parseCurrentHousehold = (value: string | null) => {
        if (!value) return null;
        try {
            const parsed = JSON.parse(value);
            if (parsed && typeof parsed === 'object') {
                return {
                    id:
                        String(
                            parsed.id ||
                                parsed.household_id ||
                                parsed.householdId,
                        ) || '',
                    name: String(parsed.name || parsed.household_name || ''),
                };
            }
        } catch {
            return { id: value, name: '' };
        }
        return null;
    };

    const getLocalHouseholds = async (): Promise<
        { id: string; name: string }[]
    > => {
        const userHouseholds = await AsyncStorage.getItem('@userHouseholds');
        if (!userHouseholds) return [];

        try {
            const parsed = JSON.parse(userHouseholds);
            console.log('Parsed local households:', parsed);
            if (!Array.isArray(parsed)) return [];

            const entries = parsed
                .map((item) => {
                    if (!item) return null;
                    if (typeof item === 'string') {
                        return { id: item, name: '' };
                    }
                    if (typeof item === 'object') {
                        return {
                            id: String(
                                (item as any).id ||
                                    (item as any).householdId ||
                                    '',
                            ),
                            name: String(
                                (item as any).name ||
                                    (item as any).household_name ||
                                    '',
                            ),
                        };
                    }
                    return null;
                })
                .filter(
                    (household): household is { id: string; name: string } =>
                        household !== null && household.id !== '',
                );

            return await Promise.all(
                entries.map(async (entry) => {
                    if (entry.name) return entry;
                    const name = await getHouseholdNameById(entry.id);
                    return { ...entry, name };
                }),
            );
        } catch (error) {
            console.error('Fehler beim Parsen der lokalen Haushalte:', error);
            return [];
        }
    };

    const saveLocalHouseholds = async (
        households: { id: string; name: string }[],
    ) => {
        await AsyncStorage.setItem(
            '@userHouseholds',
            JSON.stringify(households),
        );
    };

    // const setLocalCurrentHousehold = async (
    //     household: { id: string; name: string } | null,
    // ) => {
    //     if (!household) {
    //         await AsyncStorage.removeItem('@currentHousehold');
    //         return;
    //     }
    //     await AsyncStorage.setItem(
    //         '@currentHousehold',
    //         JSON.stringify(household),
    //     );
    // };

    const removeLocalHouseholdById = async (
        householdId: string,
    ): Promise<{ id: string; name: string }[]> => {
        const households = await getLocalHouseholds();
        const filtered = households.filter((h) => h.id !== householdId);
        await saveLocalHouseholds(filtered);
        return filtered;
    };

    const setUserCurrentHouseholdFirestore = async (
        householdId: string | null,
    ) => {
        const updateData = householdId
            ? { currentHousehold: householdId }
            : { currentHousehold: FieldValue.delete() };
        await setDoc(doc(db, 'users', userId), updateData, { merge: true });
    };

    const removeHouseholdFromUserFirestore = async (householdId: string) => {
        await setDoc(
            doc(db, 'users', userId),
            {
                households: FieldValue.arrayRemove(householdId),
            },
            { merge: true },
        );
    };

    const handleLeave = async () => {
        if (!currentHouseholdData?.id) {
            Alert.alert(
                'Fehler',
                'Kein aktueller Haushalt in AsyncStorage gefunden.',
            );
            return;
        }

        setIsLoading(true);

        try {
            const oldHouseholdId = currentHouseholdData.id;
            const householdToSwitch = selectedHouseholdBeforeLeave
                ? allHouseholds.find(
                      (h) => h.id === selectedHouseholdBeforeLeave,
                  )
                : null;

            const q = query(
                collection(db, 'houses'),
                where('household_id', '==', oldHouseholdId),
            );
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                throw new Error('Haushalt nicht gefunden.');
            }

            const houseDoc = querySnapshot.docs[0];
            const houseData = houseDoc.data() as Household;
            let deletedHousehold = false;

            if (houseData.members.length <= 1) {
                const alertResult = await new Promise((resolve) => {
                    Alert.alert(
                        'Haushalt verlassen',
                        'Du bist das letzte Mitglied dieses Haushalts. Dadurch werden der Haushalt sowie alle Pflanzen gelöscht. Möchtest du den Haushalt wirklich verlassen?',
                        [
                            {
                                text: 'Abbrechen',
                                onPress: () => resolve(false),
                            },
                            { text: 'Löschen', onPress: () => resolve(true) },
                        ],
                    );
                });

                if (!alertResult) {
                    setIsLoading(false);
                    return;
                }
                await deleteDoc(doc(db, 'houses', houseDoc.id));
                await deletePlantsForHousehold(oldHouseholdId);
                deletedHousehold = true;
            } else if (houseData.owner === userId) {
                // Fall mehr als ein Mitglied und man ist owner
                const newOwnerId = houseData.members.find(
                    (id) => id !== userId,
                );
                if (newOwnerId) {
                    await setDoc(
                        doc(db, 'houses', houseDoc.id),
                        { owner: newOwnerId },
                        { merge: true },
                    );
                }
            }

            if (!deletedHousehold) {
                await setDoc(
                    doc(db, 'houses', houseDoc.id),
                    { members: FieldValue.arrayRemove(userId) },
                    { merge: true },
                );
            }

            const remainingLocalHouseholds =
                await removeLocalHouseholdById(oldHouseholdId);

            if (householdToSwitch) {
                await HouseholdService.saveHouseholdLocally(
                    householdToSwitch.id,
                    householdToSwitch.name,
                );
                await setUserCurrentHouseholdFirestore(householdToSwitch.id);
            } else if (remainingLocalHouseholds.length > 0) {
                const nextHousehold = remainingLocalHouseholds[0];
                await HouseholdService.saveHouseholdLocally(
                    nextHousehold.id,
                    nextHousehold.name,
                );
                await setUserCurrentHouseholdFirestore(nextHousehold.id);
            } else {
                // await setLocalCurrentHousehold(null);
                // await setUserCurrentHouseholdFirestore(null);
            }

            await removeHouseholdFromUserFirestore(oldHouseholdId);

            Alert.alert('Erfolg', 'Haushalt verlassen!', [
                { text: 'OK', onPress: onClose },
            ]);
        } catch (error) {
            console.error('Fehler:', error);
            Alert.alert('Fehler', 'Haushalt konnte nicht verlassen werden.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true}>
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>
                            Haushalt verlassen
                        </Text>
                    </View>

                    <ScrollView style={styles.formContainer}>
                        {/* Aktueller Haushalt */}
                        {currentHouseholdData && (
                            <View style={styles.section}>
                                <Text style={styles.sectionLabel}>
                                    Dein aktueller Haushalt:
                                </Text>
                                <View style={styles.currentHouseholdBox}>
                                    <Text style={styles.householdName}>
                                        {currentHouseholdData.name}
                                    </Text>
                                    <Text style={styles.householdId}>
                                        ID: {currentHouseholdData.id}
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* Andere verfügbare Haushalte */}
                        {allHouseholds.length > 1 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionLabel}>
                                    Vor dem Verlassen zu anderem Haushalt
                                    wechseln:
                                </Text>
                                {allHouseholds
                                    .filter(
                                        (h) =>
                                            h.id !== currentHouseholdData?.id,
                                    )
                                    .map((household) => (
                                        <TouchableOpacity
                                            key={household.id}
                                            onPress={() =>
                                                setSelectedHouseholdBeforeLeave(
                                                    household.id,
                                                )
                                            }
                                            style={[
                                                styles.householdOption,
                                                selectedHouseholdBeforeLeave ===
                                                    household.id &&
                                                    styles.householdOptionSelected,
                                            ]}
                                        >
                                            <View style={styles.optionCheckbox}>
                                                {selectedHouseholdBeforeLeave ===
                                                    household.id && (
                                                    <Text
                                                        style={
                                                            styles.checkmarkText
                                                        }
                                                    >
                                                        ✓
                                                    </Text>
                                                )}
                                            </View>
                                            <View style={styles.optionContent}>
                                                <Text style={styles.optionName}>
                                                    {household.name}
                                                </Text>
                                                <Text style={styles.optionId}>
                                                    {household.id}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                            </View>
                        )}

                        {allHouseholds.length <= 1 && (
                            <View style={styles.section}>
                                <Text style={styles.warningText}>
                                    Du hast keinen anderen Haushalt. Nach dem
                                    Verlassen bleibst du ohne aktiven Haushalt.
                                </Text>
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.cancelButton}
                        >
                            <Text style={styles.cancelButtonText}>
                                Abbrechen
                            </Text>
                        </TouchableOpacity>
                        {allHouseholds.length > 1 &&
                            selectedHouseholdBeforeLeave && (
                                <TouchableOpacity
                                    onPress={handleLeave}
                                    disabled={isLoading}
                                    style={[
                                        styles.leaveButton,
                                        isLoading && styles.buttonDisabled,
                                    ]}
                                >
                                    <Text style={styles.leaveButtonText}>
                                        {isLoading
                                            ? 'Wird verlassen...'
                                            : 'Verlassen'}
                                    </Text>
                                </TouchableOpacity>
                            )}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 0,
        maxHeight: '80%',
        shadowColor: '#000',
        elevation: 5,
        overflow: 'hidden',
    },
    header: {
        backgroundColor: colors.green.success300,
        padding: 20,
        paddingTop: 25,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.background.white,
        textAlign: 'center',
    },
    formContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    section: {
        marginBottom: 20,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.green.success700,
        marginBottom: 10,
        letterSpacing: 0.5,
    },
    currentHouseholdBox: {
        backgroundColor: colors.background.white,
        borderRadius: 10,
        padding: 15,
        borderLeftWidth: 4,
        borderLeftColor: colors.green.success700,
    },
    householdName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.green.success700,
        marginBottom: 4,
    },
    householdId: {
        fontSize: 12,
        color: colors.green.success700,
    },
    householdOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        marginBottom: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.green.success300,
        backgroundColor: colors.background.white,
    },
    householdOptionSelected: {
        borderColor: colors.green.success300,
        backgroundColor: colors.green.success300,
    },
    optionCheckbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: colors.green.success700,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        backgroundColor: colors.background.white,
    },
    checkmarkText: {
        color: colors.green.success700,
        fontSize: 16,
        fontWeight: 'bold',
    },
    optionContent: {
        flex: 1,
    },
    optionName: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.green.success700,
        marginBottom: 2,
    },
    optionId: {
        fontSize: 11,
        color: colors.green.success700,
    },
    warningText: {
        fontSize: 13,
        color: colors.error.brown,
        backgroundColor: colors.background.background,
        padding: 12,
        borderRadius: 8,
        borderLeftWidth: 4,
        borderLeftColor: colors.error.brown,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: colors.background.background,
        backgroundColor: colors.background.white,
    },
    cancelButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: colors.background.white,
        marginRight: 10,
    },
    cancelButtonText: {
        color: colors.green.success700,
        fontWeight: '600',
        fontSize: 14,
    },
    leaveButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: colors.green.darkGreen,
        flex: 1,
        alignItems: 'center',
    },
    leaveButtonText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 14,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
});

export default LeaveHouseholdModal;
