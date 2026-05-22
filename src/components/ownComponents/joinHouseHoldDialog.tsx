import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    FieldValue,
    collection,
    doc,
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
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { colors } from '../../constants/colors';

interface Props {
    isVisible: boolean;
    onClose: () => void;
    userId: string;
}

export interface Household {
    household_id: string;
    household_name: string;
    household_password: string;
    owner: string; // User ID
    members: string[]; // Array von User IDs
    rooms: string[];
}

export const JoinHouseholdModal = ({ isVisible, onClose, userId }: Props) => {
    const [joinId, setJoinId] = useState('');
    const [joinPassword, setJoinPassword] = useState('');

    const [hasHousehold, setHasHousehold] = useState(false);

    useEffect(() => {
        const checkHasHousehold = async () => {
            const userHouseholds =
                await AsyncStorage.getItem('@userHouseholds');
            console.log('UserHouseholds:', !!userHouseholds);
            setHasHousehold(!!userHouseholds);
        };
        checkHasHousehold();
    }, []);

    const saveHouseholdLocally = async (
        householdId: string,
        householdName: string,
    ) => {
        if (!householdId) {
            console.error('householdId ist undefined!');
            return;
        }
        try {
            const userHouseholds =
                await AsyncStorage.getItem('@userHouseholds');
            let currentHouseholds: string[] = [];
            if (userHouseholds) {
                try {
                    const parsed = JSON.parse(userHouseholds);
                    currentHouseholds = Array.isArray(parsed)
                        ? parsed
                              .map((h) =>
                                  typeof h === 'string' ? h : h.householdId,
                              )
                              .filter(Boolean)
                        : [];
                } catch {
                    currentHouseholds = [];
                }
            }

            if (!currentHouseholds.includes(householdId)) {
                await AsyncStorage.setItem(
                    '@userHouseholds',
                    JSON.stringify([...currentHouseholds, householdId]),
                );
            }
            await AsyncStorage.setItem('@currentHousehold', householdId);
        } catch (error) {
            console.error('Fehler:', error);
        }
    };

    const handleJoin = async () => {
        if (!joinId.trim() || !joinPassword.trim()) {
            Alert.alert('Fehler', 'Haushalts-ID und Pin sind Pflichtfelder.');
            return;
        }

        try {
            const db = getFirestore();

            const q = query(
                collection(db, 'houses'),
                where('household_id', '==', joinId),
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const houseDoc = querySnapshot.docs[0];
                const houseData = houseDoc.data();
                if (
                    houseData.household_password !== joinPassword ||
                    houseData.household_id !== joinId
                ) {
                    Alert.alert('Fehler', 'Falsche Haushalts-ID oder Pin.');
                    return;
                }
                await saveHouseholdLocally(
                    houseData.household_id,
                    houseData.household_name,
                );
                await setDoc(
                    doc(db, 'houses', houseDoc.id),
                    {
                        members: FieldValue.arrayUnion(userId),
                    },
                    { merge: true },
                );

                await setDoc(
                    doc(db, 'users', userId),
                    {
                        currentHousehold: joinId,
                        households: FieldValue.arrayUnion(joinId),
                    },
                    { merge: true },
                );

                Alert.alert(
                    'Erfolg!',
                    `Haushalt "${houseData.household_name}" beigetreten!`,
                    [{ text: 'OK', onPress: onClose }],
                );
            } else {
                Alert.alert('Fehler', 'Haushalt nicht gefunden.');
            }
        } catch (error) {
            console.error('Fehler:', error);
            Alert.alert(
                'Fehler',
                'Dem Haushalt konnte nicht beigetreten werden.',
            );
        }
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true}>
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <ScrollView style={styles.formContainer}>
                        <>
                            <Text style={styles.label}>Haushalts-ID</Text>
                            <TextInput
                                style={styles.input}
                                value={joinId}
                                onChangeText={setJoinId}
                                placeholder="ID eingeben"
                            />

                            <Text style={styles.label}>Pin</Text>
                            <TextInput
                                style={styles.input}
                                value={joinPassword}
                                onChangeText={setJoinPassword}
                                secureTextEntry
                                placeholder="****"
                            />
                        </>
                    </ScrollView>

                    <View style={styles.buttonRow}>
                        {hasHousehold && (
                            <TouchableOpacity
                                onPress={onClose}
                                style={styles.cancelButton}
                            >
                                <Text style={styles.cancelButtonText}>
                                    Abbrechen
                                </Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            onPress={handleJoin}
                            style={styles.submitButton}
                        >
                            <Text
                                style={{ color: 'white', fontWeight: 'bold' }}
                            >
                                Beitreten
                            </Text>
                        </TouchableOpacity>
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
        padding: 20,
        maxHeight: '80%',
        shadowColor: '#000',
        elevation: 5,
    },
    tabContainer: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    tab: {
        flex: 1,
        padding: 10,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: '#eee',
    },
    activeTab: {
        borderBottomColor: colors.green.success700,
    },
    activeTabText: {
        color: colors.green.success700,
        fontWeight: 'bold',
    },
    tabText: { color: '#888' },
    formContainer: { width: '100%' },
    label: { fontWeight: 'bold', marginBottom: 5, marginTop: 10 },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 8,
        marginBottom: 10,
    },
    addButton: { padding: 10, alignItems: 'center' },
    addButtonText: { color: colors.green.success700 },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    submitButton: {
        backgroundColor: colors.green.success300,
        padding: 12,
        borderRadius: 8,
        minWidth: 100,
        alignItems: 'center',
    },
    cancelButton: {
        padding: 12,
    },
    cancelButtonText: {
        color: colors.green.success700,
    },
});

export default JoinHouseholdModal;
