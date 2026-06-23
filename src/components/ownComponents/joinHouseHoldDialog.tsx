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
import React, { useState } from 'react';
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
import { HouseholdService } from '../../services/households/householdService';

import { useFocusEffect } from 'expo-router';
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

    useFocusEffect(() => {
        const checkHasHousehold = async () => {
            const currentHousehold =
                await AsyncStorage.getItem('@currentHousehold');
            setHasHousehold(!!currentHousehold);
        };
        checkHasHousehold();
    });

    // Removed saveHouseholdLocally, using HouseholdService.joinHousehold instead

    const handleJoin = async () => {
        if (!joinId.trim() || !joinPassword.trim()) {
            Alert.alert('Fehler', 'Haushalts-ID und Pin sind Pflichtfelder.');
            return;
        }

        try {
            const houseData = await HouseholdService.joinHousehold(
                joinId,
                joinPassword,
                userId,
            );
            Alert.alert(
                'Erfolg!',
                `Haushalt "${houseData.household_name}" beigetreten!`,
                [{ text: 'OK', onPress: onClose }],
            );
        } catch (error: any) {
            console.error('Fehler:', error);
            Alert.alert(
                'Fehler',
                error.message ||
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
