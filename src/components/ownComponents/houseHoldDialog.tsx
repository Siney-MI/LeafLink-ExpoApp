import {
    addDoc,
    collection,
    getFirestore,
} from '@react-native-firebase/firestore';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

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
    rooms: string[];
}

export const HouseholdModal = ({ isVisible, onClose, userId }: Props) => {
    const [mode, setMode] = useState<'create' | 'join'>('create');

    // States für Erstellen
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [rooms, setRooms] = useState<string[]>(['Wohnzimmer']); // Initialer Raum

    // States für Beitreten
    const [joinId, setJoinId] = useState('');
    const [joinPassword, setJoinPassword] = useState('');

    // Dynamische Räume verwalten
    const addRoomField = () => setRooms([...rooms, '']);
    const updateRoom = (text: string, index: number) => {
        const newRooms = [...rooms];
        newRooms[index] = text;
        setRooms(newRooms);
    };

    const handleCreate = async () => {
        const householdData: Household = {
            household_id: Math.random().toString(36).substr(2, 9), // Beispiel ID Generierung
            household_name: name,
            household_password: password,
            owner: userId,
            rooms: rooms.filter((r) => r.trim() !== ''),
        };
        console.log('Sende an Firebase:', householdData);
        const db = getFirestore();
        await addDoc(collection(db, 'houses'), householdData);
        onClose();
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

                                <Text style={styles.label}>Passwort</Text>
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

                                <Text style={styles.label}>Passwort</Text>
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
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.cancelButton}
                        >
                            <Text>Abbrechen</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={
                                mode === 'create'
                                    ? handleCreate
                                    : () => console.log('Join')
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
        borderBottomColor: '#2196F3',
    },
    activeTabText: {
        color: '#2196F3',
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
    addButtonText: { color: '#2196F3' },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    submitButton: {
        backgroundColor: '#2196F3',
        padding: 12,
        borderRadius: 8,
        minWidth: 100,
        alignItems: 'center',
    },
    cancelButton: {
        padding: 12,
    },
});

export default HouseholdModal;
