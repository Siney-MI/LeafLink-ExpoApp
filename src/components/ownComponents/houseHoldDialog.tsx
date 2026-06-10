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
import { HouseholdService } from '../../services/households/householdService';

interface Props {
    isVisible: boolean;
    onClose: () => void;
    userId: string;
}

export const HouseholdModal = ({ isVisible, onClose, userId }: Props) => {
    const [mode, setMode] = useState<'create' | 'join'>('create');
    const [hasHousehold, setHasHousehold] = useState(false);

    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [rooms, setRooms] = useState<string[]>(['Wohnzimmer']);

    const [joinId, setJoinId] = useState('');
    const [joinPassword, setJoinPassword] = useState('');

    useEffect(() => {
        if (isVisible) {
            HouseholdService.hasCurrentHousehold().then(setHasHousehold);
        }
    }, [isVisible]);

    const addRoomField = () => setRooms([...rooms, '']);
    const updateRoom = (text: string, index: number) => {
        const newRooms = [...rooms];
        newRooms[index] = text;
        setRooms(newRooms);
    };

    const handleCreate = async () => {
        if (!name.trim() || !password.trim()) {
            Alert.alert('Fehler', 'Name und Passwort sind Pflichtfelder.');
            return;
        }

        try {
            const newHousehold = await HouseholdService.createHousehold(
                name,
                password,
                rooms,
                userId,
            );

            Alert.alert(
                'Erfolg!',
                `Haushalt "${name}" erstellt!\nHaushalts-ID: ${newHousehold.household_id}`,
                [{ text: 'OK', onPress: onClose }],
            );
        } catch (error) {
            console.error('Fehler:', error);
            Alert.alert('Fehler', 'Haushalt konnte nicht erstellt werden.');
        }
    };

    const handleJoin = async () => {
        if (!joinId.trim() || !joinPassword.trim()) {
            Alert.alert('Fehler', 'Haushalts-ID und Pin sind Pflichtfelder.');
            return;
        }

        try {
            const joinedHousehold = await HouseholdService.joinHousehold(
                joinId,
                joinPassword,
                userId,
            );

            Alert.alert(
                'Erfolg!',
                `Haushalt "${joinedHousehold.household_name}" beigetreten!`,
                [{ text: 'OK', onPress: onClose }],
            );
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
                    {/* Tab Switcher */}
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            onPress={() => setMode('create')}
                            style={[
                                styles.tab,
                                mode === 'create' && styles.activeTab,
                            ]}
                        >
                            <Text
                                style={
                                    mode === 'create'
                                        ? styles.activeTabText
                                        : styles.tabText
                                }
                            >
                                Erstellen
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => setMode('join')}
                            style={[
                                styles.tab,
                                mode === 'join' && styles.activeTab,
                            ]}
                        >
                            <Text
                                style={
                                    mode === 'join'
                                        ? styles.activeTabText
                                        : styles.tabText
                                }
                            >
                                Beitreten
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.formContainer}>
                        {mode === 'create' ? (
                            <>
                                <Text style={styles.label}>
                                    Name des Haushalts
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Musterhaus"
                                />

                                <Text style={styles.label}>Pin</Text>
                                <TextInput
                                    style={styles.input}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                    placeholder="****"
                                />

                                <Text style={styles.label}>Räume</Text>
                                {rooms.map((room, index) => (
                                    <TextInput
                                        key={index}
                                        style={styles.input}
                                        value={room}
                                        onChangeText={(text) =>
                                            updateRoom(text, index)
                                        }
                                        placeholder={`Raum ${index + 1}`}
                                    />
                                ))}
                                <TouchableOpacity
                                    onPress={addRoomField}
                                    style={styles.addButton}
                                >
                                    <Text style={styles.addButtonText}>
                                        + Raum hinzufügen
                                    </Text>
                                </TouchableOpacity>
                            </>
                        ) : (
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
                        )}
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
                            onPress={
                                mode === 'create' ? handleCreate : handleJoin
                            }
                            style={styles.submitButton}
                        >
                            <Text
                                style={{ color: 'white', fontWeight: 'bold' }}
                            >
                                {mode === 'create' ? 'Erstellen' : 'Beitreten'}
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

export default HouseholdModal;
