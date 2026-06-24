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
import { useAuth } from '../../context/auth-context';
import { UserService } from '../../services/users/userService';

interface Props {
    isVisible: boolean;
    onClose: () => void;
    userId: string;
}

export const UserManagementDialog = ({ isVisible, onClose, userId }: Props) => {
    const { user, logout } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (isVisible && userId) {
            loadUserProfile();
            if (user?.email) {
                setEmail(user.email);
            }
            setPassword('');
        }
    }, [isVisible, userId, user]);

    const loadUserProfile = async () => {
        try {
            const profile = await UserService.getUserProfile(userId);
            if (profile?.username) {
                setName(profile.username);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateName = async () => {
        try {
            if (!name.trim()) {
                Alert.alert('Fehler', 'Name darf nicht leer sein.');
                return;
            }
            await UserService.updateName(userId, name);
            Alert.alert('Erfolg', 'Name erfolgreich aktualisiert.');
            onClose();
        } catch (error: any) {
            Alert.alert(
                'Fehler',
                error.message || 'Name konnte nicht aktualisiert werden.',
            );
        }
    };

    const handleUpdateEmail = async () => {
        try {
            if (!email.trim() || !email.includes('@')) {
                Alert.alert(
                    'Fehler',
                    'Bitte eine gültige E-Mail-Adresse eingeben.',
                );
                return;
            }
            await UserService.updateUserEmail(userId, email);
            Alert.alert('Erfolg', 'E-Mail erfolgreich aktualisiert.');
            onClose();
        } catch (error: any) {
            Alert.alert(
                'Fehler',
                error.message || 'E-Mail konnte nicht aktualisiert werden.',
            );
        }
    };

    const handleUpdatePassword = async () => {
        try {
            if (!password.trim() || password.length < 6) {
                Alert.alert(
                    'Fehler',
                    'Das Passwort muss mindestens 6 Zeichen lang sein.',
                );
                return;
            }
            await UserService.updateUserPassword(password);
            Alert.alert('Erfolg', 'Passwort erfolgreich aktualisiert.');
            setPassword('');
            onClose();
        } catch (error: any) {
            Alert.alert(
                'Fehler',
                error.message ||
                    'Passwort konnte nicht aktualisiert werden. Ggf. musst du dich neu einloggen.',
            );
        }
    };

    const handleVerifyEmail = async () => {
        try {
            await UserService.sendVerificationEmail();
            Alert.alert(
                'Erfolg',
                'Bestätigungs-E-Mail wurde gesendet. Bitte prüfe deinen Posteingang.',
            );
        } catch (error: any) {
            Alert.alert(
                'Fehler',
                error.message ||
                    'Bestätigungs-E-Mail konnte nicht gesendet werden.',
            );
        }
    };

    const handleDeleteProfile = () => {
        Alert.alert(
            'Profil löschen',
            'Bist du sicher, dass du dein Profil unwiderruflich löschen möchtest? Alle deine Daten gehen verloren.',
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await UserService.deleteUserProfile(userId);
                            Alert.alert(
                                'Erfolg',
                                'Dein Profil wurde gelöscht.',
                            );
                            try {
                                await logout();
                            } catch (logoutError) {
                                console.log('User ist bereits abgemeldet.');
                            }
                        } catch (error: any) {
                            Alert.alert(
                                'Fehler',
                                error.message ||
                                    'Profil konnte nicht gelöscht werden. Ggf. musst du dich neu einloggen.',
                            );
                        }
                    },
                },
            ],
        );
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true}>
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.headerRow}>
                        <Text style={styles.modalTitle}>Profil bearbeiten</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.closeText}>X</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.formContainer}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Name Section */}
                        <Text style={styles.label}>Benutzername</Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[
                                    styles.input,
                                    { flex: 1, marginBottom: 0 },
                                ]}
                                value={name}
                                onChangeText={setName}
                                placeholder="Dein Name"
                            />
                            <TouchableOpacity
                                style={styles.smallButton}
                                onPress={handleUpdateName}
                            >
                                <Text style={styles.smallButtonText}>
                                    Speichern
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Email Section */}
                        <Text style={styles.label}>E-Mail Adresse</Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[
                                    styles.input,
                                    { flex: 1, marginBottom: 0 },
                                ]}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="deine@email.de"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                style={styles.smallButton}
                                onPress={handleUpdateEmail}
                            >
                                <Text style={styles.smallButtonText}>
                                    Speichern
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {user && !user.emailVerified && (
                            <TouchableOpacity
                                style={styles.verifyButton}
                                onPress={handleVerifyEmail}
                            >
                                <Text style={styles.verifyButtonText}>
                                    E-Mail jetzt bestätigen
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Password Section */}
                        <Text style={styles.label}>Neues Passwort</Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[
                                    styles.input,
                                    { flex: 1, marginBottom: 0 },
                                ]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="******"
                                secureTextEntry
                            />
                            <TouchableOpacity
                                style={styles.smallButton}
                                onPress={handleUpdatePassword}
                            >
                                <Text style={styles.smallButtonText}>
                                    Ändern
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.separator} />

                        {/* Delete Profile */}
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={handleDeleteProfile}
                        >
                            <Text style={styles.deleteButtonText}>
                                Profil löschen
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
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
        maxHeight: '85%',
        shadowColor: '#000',
        elevation: 5,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    closeText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.secondary,
        padding: 5,
    },
    formContainer: {
        width: '100%',
    },
    label: {
        fontWeight: 'bold',
        marginBottom: 5,
        marginTop: 15,
        color: colors.text.main,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 8,
        marginBottom: 10,
        color: colors.text.main,
    },
    smallButton: {
        backgroundColor: colors.green.success300,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
        justifyContent: 'center',
    },
    smallButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    verifyButton: {
        marginTop: 10,
        padding: 10,
        borderRadius: 8,
        backgroundColor: colors.background.background,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        alignItems: 'center',
    },
    verifyButtonText: {
        color: colors.text.main,
        fontWeight: '600',
    },
    separator: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 25,
    },
    deleteButton: {
        backgroundColor: colors.error.error0,
        borderWidth: 1,
        borderColor: colors.error.error100,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
    },
    deleteButtonText: {
        color: colors.error.red,
        fontWeight: 'bold',
    },
});
