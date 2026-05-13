import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    useColorScheme,
    View,
} from 'react-native';
import AppTabs from '../components/app-tabs';
import { colors } from '../constants/colors';
import { AuthProvider, useAuth } from '../context/auth-context';
import '../global.css';

function Root() {
    const { user, loading, login, guest, signUp, logout } = useAuth();
    const scheme = useColorScheme(); // checkt dark/light mode

    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [passConfirm, setPassConfirm] = useState('');
    const [name, setName] = useState('');
    const [toast, setToast] = useState<string | null>(null);
    const [isRegistering, setIsRegistering] = useState(false);

    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(id);
    }, [toast]);

    const bgColor =
        scheme === 'dark' ? 'colors.text.main' : colors.background.background;
    const textColor = colors.text.main;
    const inputBorderColor = colors.green.success300;
    const inputBgColor = colors.background.white;
    const buttonColor = colors.green.success300;
    const buttonColor2 = colors.blue.blue;
    const buttonTextColor = colors.background.white;
    const textColor2 = colors.text.secondary;

    // email-check mit regex
    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // passwort-check (größer gleich 6 zeichen)
    const isValidPassword = (password: string): boolean => {
        return password.length >= 6;
    };

    if (loading)
        return (
            <View style={{ flex: 1, justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );

    if (!user) {
        if (isRegistering) {
            return (
                <>
                    <View
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            padding: 20,
                            backgroundColor: bgColor,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 28,
                                textAlign: 'center',
                                marginBottom: 30,
                                color: textColor,
                                fontWeight: 'bold',
                            }}
                        >
                            Konto erstellen
                        </Text>
                        <TextInput
                            placeholder="Name"
                            placeholderTextColor={textColor2}
                            value={name}
                            onChangeText={setName}
                            style={{
                                borderWidth: 1,
                                padding: 12,
                                borderRadius: 8,
                                color: textColor,
                                borderColor: inputBorderColor,
                                backgroundColor: inputBgColor,
                                marginBottom: 12,
                                fontSize: 16,
                            }}
                        />
                        <TextInput
                            placeholder="E-Mail"
                            placeholderTextColor={textColor2}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            style={{
                                borderWidth: 1,
                                padding: 12,
                                borderRadius: 8,
                                color: textColor,
                                borderColor: inputBorderColor,
                                backgroundColor: inputBgColor,
                                marginBottom: 12,
                                fontSize: 16,
                            }}
                        />
                        <TextInput
                            placeholder="Passwort"
                            placeholderTextColor={textColor2}
                            value={pass}
                            onChangeText={setPass}
                            secureTextEntry
                            style={{
                                borderWidth: 1,
                                padding: 12,
                                borderRadius: 8,
                                color: textColor,
                                borderColor: inputBorderColor,
                                backgroundColor: inputBgColor,
                                marginBottom: 12,
                                fontSize: 16,
                            }}
                        />
                        <TextInput
                            placeholder="Passwort bestätigen"
                            placeholderTextColor={textColor2}
                            value={passConfirm}
                            onChangeText={setPassConfirm}
                            secureTextEntry
                            style={{
                                borderWidth: 1,
                                padding: 12,
                                borderRadius: 8,
                                color: textColor,
                                borderColor: inputBorderColor,
                                backgroundColor: inputBgColor,
                                marginBottom: 24,
                                fontSize: 16,
                            }}
                        />
                        <Pressable
                            style={{
                                backgroundColor: buttonColor,
                                borderRadius: 8,
                                padding: 14,
                                marginBottom: 12,
                                alignItems: 'center',
                            }}
                            onPress={() => {
                                // Validierungen
                                if (!email.trim()) {
                                    setToast(
                                        'Bitte geben Sie eine E-Mail-Adresse ein.',
                                    );
                                    return;
                                }
                                if (!isValidEmail(email)) {
                                    setToast(
                                        'E-Mail-Adresse ungültig. Bitte überprüfen Sie das Format.',
                                    );
                                    return;
                                }
                                if (!pass) {
                                    setToast(
                                        'Bitte geben Sie ein Passwort ein.',
                                    );
                                    return;
                                }
                                if (!isValidPassword(pass)) {
                                    setToast(
                                        'Passwort muss mindestens 6 Zeichen lang sein.',
                                    );
                                    return;
                                }
                                if (!name.trim()) {
                                    setToast(
                                        'Bitte geben Sie einen Namen ein.',
                                    );
                                    return;
                                }
                                if (pass !== passConfirm) {
                                    setToast(
                                        'Passwörter stimmen nicht überein.',
                                    );
                                    return;
                                }
                                signUp(email, pass, name).catch((e: any) => {
                                    console.error(
                                        'Registrierung fehlgeschlagen:',
                                        e,
                                    );
                                    setToast(
                                        'Registrierung fehlgeschlagen. Diese E-Mail ist möglicherweise bereits registriert.',
                                    );
                                });
                            }}
                        >
                            <Text
                                style={{
                                    color: buttonTextColor,
                                    fontSize: 16,
                                    fontWeight: 'bold',
                                }}
                            >
                                Konto erstellen
                            </Text>
                        </Pressable>
                        <Pressable
                            style={{
                                backgroundColor: textColor2,
                                borderRadius: 8,
                                padding: 14,
                                alignItems: 'center',
                            }}
                            onPress={() => {
                                setIsRegistering(false);
                                setEmail('');
                                setPass('');
                                setPassConfirm('');
                                setToast(null);
                            }}
                        >
                            <Text
                                style={{
                                    color: buttonTextColor,
                                    fontSize: 16,
                                    fontWeight: 'bold',
                                }}
                            >
                                Zurück
                            </Text>
                        </Pressable>
                    </View>
                    {toast ? (
                        <View
                            style={{
                                position: 'absolute',
                                left: 20,
                                right: 20,
                                top: 60,
                                zIndex: 1000,
                                backgroundColor: colors.error.red,
                                padding: 18,
                                borderRadius: 12,
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: colors.background.white,
                                    fontSize: 16,
                                    fontWeight: '600',
                                    textAlign: 'center',
                                }}
                            >
                                {toast}
                            </Text>
                        </View>
                    ) : null}
                </>
            );
        }

        //wenn user nicht eingeloggt ist, zeige login screen
        return (
            <>
                <View
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        padding: 20,
                        backgroundColor: bgColor,
                    }}
                >
                    <Text
                        style={{
                            fontSize: 32,
                            textAlign: 'center',
                            marginBottom: 40,
                            color: textColor,
                            fontWeight: 'bold',
                        }}
                    >
                        LeafLink
                    </Text>
                    <TextInput
                        placeholder="E-Mail"
                        placeholderTextColor={textColor2}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        style={{
                            borderWidth: 1,
                            padding: 12,
                            borderRadius: 8,
                            color: textColor,
                            borderColor: inputBorderColor,
                            backgroundColor: inputBgColor,
                            marginBottom: 12,
                            fontSize: 16,
                        }}
                    />
                    <TextInput
                        placeholder="Passwort"
                        placeholderTextColor={textColor2}
                        value={pass}
                        onChangeText={setPass}
                        secureTextEntry
                        style={{
                            borderWidth: 1,
                            padding: 12,
                            borderRadius: 8,
                            color: textColor,
                            borderColor: inputBorderColor,
                            backgroundColor: inputBgColor,
                            marginBottom: 24,
                            fontSize: 16,
                        }}
                    />
                    <Pressable
                        style={{
                            backgroundColor: buttonColor,
                            borderRadius: 8,
                            padding: 14,
                            marginBottom: 12,
                            alignItems: 'center',
                        }}
                        onPress={() => {
                            if (!email.trim()) {
                                setToast(
                                    'Bitte geben Sie eine E-Mail-Adresse ein.',
                                );
                                return;
                            }
                            if (!pass) {
                                setToast('Bitte geben Sie ein Passwort ein.');
                                return;
                            }
                            login(email, pass).catch((e: any) => {
                                setToast(
                                    'E-Mail oder Passwort ist falsch. Bitte versuchen Sie es erneut.',
                                );
                            });
                        }}
                    >
                        <Text
                            style={{
                                color: buttonTextColor,
                                fontSize: 16,
                                fontWeight: 'bold',
                            }}
                        >
                            Einloggen
                        </Text>
                    </Pressable>
                    <Pressable
                        style={{
                            backgroundColor: buttonColor2,
                            borderRadius: 8,
                            padding: 14,
                            marginBottom: 12,
                            alignItems: 'center',
                        }}
                        onPress={() => setIsRegistering(true)}
                    >
                        <Text
                            style={{
                                color: buttonTextColor,
                                fontSize: 16,
                                fontWeight: 'bold',
                            }}
                        >
                            Registrieren
                        </Text>
                    </Pressable>
                    <Pressable
                        style={{
                            backgroundColor: textColor2,
                            borderRadius: 8,
                            padding: 14,
                            alignItems: 'center',
                        }}
                        onPress={guest}
                    >
                        <Text
                            style={{
                                color: buttonTextColor,
                                fontSize: 16,
                                fontWeight: 'bold',
                            }}
                        >
                            Als Gast fortfahren
                        </Text>
                    </Pressable>
                </View>
                {toast ? (
                    <View
                        style={{
                            position: 'absolute',
                            left: 20,
                            right: 20,
                            top: 60,
                            zIndex: 1000,
                            backgroundColor: colors.error.red,
                            padding: 18,
                            borderRadius: 12,
                            alignItems: 'center',
                        }}
                    >
                        <Text
                            style={{
                                color: colors.background.white,
                                fontSize: 16,
                                fontWeight: '600',
                                textAlign: 'center',
                            }}
                        >
                            {toast}
                        </Text>
                    </View>
                ) : null}
            </>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <AppTabs />
            <Pressable
                style={{
                    backgroundColor: colors.error.red,
                    padding: 12,
                    alignItems: 'center',
                    borderRadius: 8,
                    margin: 10,
                }}
                onPress={logout}
            >
                <Text
                    style={{
                        color: buttonTextColor,
                        fontSize: 14,
                        fontWeight: 'bold',
                    }}
                >
                    Logout
                </Text>
            </Pressable>
        </View>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <Root />
        </AuthProvider>
    );
}
