import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    FieldValue,
    addDoc,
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

export const HouseholdModal = ({ isVisible, onClose, userId }: Props) => {
    const [mode, setMode] = useState<'create' | 'join'>('create');

    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [rooms, setRooms] = useState<string[]>(['Wohnzimmer']);

    const [joinId, setJoinId] = useState('');
    const [joinPassword, setJoinPassword] = useState('');

    const addRoomField = () => setRooms([...rooms, '']);
    const updateRoom = (text: string, index: number) => {
        const newRooms = [...rooms];
        newRooms[index] = text;
        setRooms(newRooms);
    };

    const saveHouseholdLocally = async (
        householdId: string,
        householdName: string,
    ) => {
        if (!householdId) {
            // 👈 Prüfe, ob householdId existiert
            console.error('❌ householdId ist undefined!');
            return;
        }
        try {
            const userHouseholds =
                await AsyncStorage.getItem('@userHouseholds');
            const currentHouseholds = userHouseholds
                ? JSON.parse(userHouseholds)
                : [];

            const newHousehold = { householdId, name: householdName };
            if (
                !currentHouseholds.some(
                    (h: any) => h.householdId === householdId,
                )
            ) {
                await AsyncStorage.setItem(
                    '@userHouseholds',
                    JSON.stringify([...currentHouseholds, newHousehold]),
                );
            }
            await AsyncStorage.setItem(
                '@currentHousehold',
                JSON.stringify(newHousehold),
            );
        } catch (error) {
            console.error('Fehler:', error);
        }
    };

    const handleCreate = async () => {
        if (!name.trim() || !password.trim()) {
            Alert.alert('Fehler', 'Name und Passwort sind Pflichtfelder.');
            return;
        }

        try {
            const db = getFirestore();
            const householdData: Household = {
                household_id: Math.random().toString(36).substr(2, 9),
                household_name: name,
                household_password: password,
                owner: userId,
                members: [userId],
                rooms: rooms.filter((r) => r.trim() !== ''),
            };

            await addDoc(collection(db, 'houses'), householdData);
            await saveHouseholdLocally(householdData.household_id, name);

            await setDoc(
                doc(db, 'users', userId),
                {
                    currentHousehold: householdData.household_id,
                    households: FieldValue.arrayUnion(
                        householdData.household_id,
                    ),
                },
                { merge: true },
            );

            Alert.alert(
                'Erfolg!',
                `Haushalt "${name}" erstellt!\nHaushalts-ID: ${householdData.household_id}`,
                [{ text: 'OK', onPress: onClose }],
            );
        } catch (error) {
            console.error('Fehler:', error);
            Alert.alert('Fehler', 'Haushalt konnte nicht erstellt werden.');
        }
    };

    const handleJoin = async () => {
        if (!joinId.trim() || !joinPassword.trim()) {
            Alert.alert('Fehler', 'Haushalts-ID und Passwort sind Pflichtfelder.');
            return;
        }

        try {
            const db = getFirestore();
            const housesRef = collection(db, 'houses');
            const q = query(housesRef, where('household_id', '==', joinId.trim()));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                Alert.alert('Fehler', 'Kein Haushalt mit dieser ID gefunden.');
                return;
            }

            const houseDoc = querySnapshot.docs[0];
            const houseData = houseDoc.data() as Household;

            if (houseData.household_password !== joinPassword) {
                Alert.alert('Fehler', 'Falsches Passwort für diesen Haushalt.');
                return;
            }

            // Prüfen, ob der User bereits Mitglied ist
            if (houseData.members?.includes(userId)) {
                Alert.alert('Hinweis', 'Du bist bereits Mitglied in diesem Haushalt.');
                return;
            }

            // 1. User zum members-Array des Haushalts in Firestore hinzufügen
            const houseDocRef = doc(db, 'houses', houseDoc.id);
            await setDoc(
                houseDocRef,
                {
                    members: FieldValue.arrayUnion(userId),
                },
                { merge: true }
            );

            // 2. Den Haushalt lokal im AsyncStorage speichern und als aktiv setzen
            await saveHouseholdLocally(joinId.trim(), houseData.household_name);

            // 3. Dem User in Firestore den Haushalt und den aktuellen Zustand hinzufügen
            await setDoc(
                doc(db, 'users', userId),
                {
                    currentHousehold: joinId.trim(),
                    households: FieldValue.arrayUnion(joinId.trim()),
                },
                { merge: true }
            );

            Alert.alert(
                'Erfolg!',
                `Du bist dem Haushalt "${houseData.household_name}" beigetreten!`,
                [{ text: 'OK', onPress: onClose }]
            );
        } catch (error) {
            console.error('Fehler beim Beitreten:', error);
            Alert.alert('Fehler', 'Haushalt beitreten fehlgeschlagen.');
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
                                    : handleJoin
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
