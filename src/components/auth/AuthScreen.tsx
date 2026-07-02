import React, { useEffect, useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { useAuth } from '../../context/auth-context';
import { TutorialIntroDialog } from '../ownComponents/tutorial/TutorialIntroDialog';
import { TutorialScreen } from '../ownComponents/tutorial/TutorialScreen';

export default function AuthScreen() {
    const { login, guest, signUp } = useAuth();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [passConfirm, setPassConfirm] = useState('');
    const [toast, setToast] = useState<string | null>(null);
    const [isRegistering, setIsRegistering] = useState(false);
    const [showTutorialDialog, setShowTutorialDialog] = useState(false);
    const [showTutorialScreen, setShowTutorialScreen] = useState(false);
    // const [showToast, setShowToast] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleDeclineTutorial = () => {
        setShowTutorialDialog(false);
        signUp(email, pass, username)
            .then(() => {
                console.log('Registrierung erfolgreich!');
            })
            .catch((e: any) => {
                setToast('Registrierung fehlgeschlagen.');
                console.error('Signup Error:', e);
            });
    };

    const handleCloseTutorial = () => {
        setShowTutorialScreen(false);
        signUp(email, pass, username)
            .then(() => {
                console.log('Registrierung erfolgreich!');
            })
            .catch((e: any) => {
                setToast('Registrierung fehlgeschlagen.');
                console.error('Signup Error:', e);
            });
    };

    const handleStartTutorial = () => {
        setShowTutorialDialog(false);
        setShowTutorialScreen(true);
    };

    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(id);
    }, [toast]);

    const buttonColor = colors.green.success300;
    const textColor2 = colors.text.secondary;

    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const isValidPassword = (password: string): boolean => {
        return password.length >= 6;
    };

    const currentIcon = showPassword ? Icons.eyeShown : Icons.eyeHidden;

    return (
        <KeyboardAvoidingView
            style={styles.globalKeyboard}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                style={styles.scrollViewWrapper}
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false} //damit dieser graue scroll balken nicht angezeigt wird
                keyboardShouldPersistTaps="handled" //bestimmt wie das ScrollView auf Berührungen reagiert, wenn die Tastatur sichtbar ist.
            >
                <View style={styles.loginContainer}>
                    <View style={styles.header}>
                        <Image
                            source={require('../../../assets/images/logo/LeafLink.gif')}
                            style={styles.logo}
                        />
                    </View>
                </View>

                <View style={{ width: '100%' }}>
                    <Text style={styles.sectionLabel}>
                        {isRegistering ? 'Konto erstellen' : 'Login'}
                    </Text>

                    {isRegistering && (
                        <TextInput
                            placeholder="Nutzername"
                            placeholderTextColor={textColor2}
                            value={username}
                            onChangeText={setUsername}
                            style={styles.inputStyle}
                        />
                    )}

                    <TextInput
                        placeholder="E-Mail"
                        placeholderTextColor={textColor2}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        style={styles.inputStyle}
                    />

                    <View style={styles.passwordInputContainer}>
                        <TextInput
                            placeholder="Passwort"
                            placeholderTextColor={textColor2}
                            value={pass}
                            onChangeText={setPass}
                            secureTextEntry={!showPassword}
                            style={styles.passwordTextInput}
                        />

                        <Pressable
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.iconStyle}
                        >
                            <currentIcon.Lib
                                name={currentIcon.name}
                                size={22}
                                color={colors.text.secondary}
                            />
                        </Pressable>
                    </View>

                    {isRegistering && (
                        <View style={styles.passwordInputContainer}>
                            <TextInput
                                placeholder="Passwort bestätigen"
                                placeholderTextColor={textColor2}
                                value={passConfirm}
                                onChangeText={setPassConfirm}
                                secureTextEntry={!showPassword}
                                style={styles.passwordTextInput}
                            />

                            <Pressable
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.iconStyle}
                            >
                                <currentIcon.Lib
                                    name={currentIcon.name}
                                    size={22}
                                    color={colors.text.secondary}
                                />
                            </Pressable>
                        </View>
                    )}

                    {!isRegistering && (
                        <View style={styles.forgotPasswordContainer}>
                            <Pressable
                                onPress={() =>
                                    console.log('Passwort vergessen gedrückt')
                                }
                            >
                                <Text style={styles.forgotPasswordText}>
                                    Passwort vergessen?
                                </Text>
                            </Pressable>
                        </View>
                    )}

                    <Pressable
                        style={styles.loginButton}
                        onPress={() => {
                            if (isRegistering && !username.trim()) {
                                setToast(
                                    'Bitte geben Sie einen Nutzernamen ein.',
                                );
                                return;
                            }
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

                            if (isRegistering) {
                                if (!isValidEmail(email)) {
                                    setToast('E-Mail-Adresse ungültig.');
                                    return;
                                }
                                if (!isValidPassword(pass)) {
                                    setToast(
                                        'Passwort muss mindestens 6 Zeichen lang sein.',
                                    );
                                    return;
                                }
                                if (pass !== passConfirm) {
                                    setToast(
                                        'Passwörter stimmen nicht überein.',
                                    );
                                    return;
                                }
                                setShowTutorialDialog(true);
                            } else {
                                login(email, pass).catch((e: any) => {
                                    setToast(
                                        'E-Mail oder Passwort ist falsch.',
                                    );
                                });
                            }
                        }}
                    >
                        <Text style={styles.buttonText}>
                            {isRegistering ? 'SIGN UP' : 'LOGIN'}
                        </Text>
                    </Pressable>
                </View>

                <View style={styles.footer}>
                    {!isRegistering ? (
                        <>
                            <Pressable
                                style={styles.guestButton}
                                onPress={guest}
                            >
                                <Text
                                    style={{
                                        color: buttonColor,
                                        fontWeight: 'bold',
                                    }}
                                >
                                    GUEST LOGIN
                                </Text>
                            </Pressable>
                            <Text style={{ color: textColor2 }}>
                                Noch keinen Account?
                                <Text
                                    onPress={() => setIsRegistering(true)}
                                    style={{
                                        color: buttonColor,
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {'  '}
                                    SIGN UP
                                </Text>
                            </Text>
                        </>
                    ) : (
                        <Text style={{ color: textColor2 }}>
                            Hast du schon einen Acount?
                            <Text
                                onPress={() => setIsRegistering(false)}
                                style={{
                                    color: buttonColor,
                                    fontWeight: 'bold',
                                }}
                            >
                                {'  '}
                                LOGIN
                            </Text>
                        </Text>
                    )}
                </View>
            </ScrollView>

            {toast && (
                <View style={styles.toastOverlay}>
                    <Text style={styles.toastText}>{toast}</Text>
                </View>
            )}

            <TutorialIntroDialog
                visible={showTutorialDialog}
                onAccept={handleStartTutorial}
                onDecline={handleDeclineTutorial}
            />

            <TutorialScreen
                visible={showTutorialScreen}
                onClose={handleCloseTutorial}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    global: {
        flex: 1,
        backgroundColor: colors.background.white,
    },
    scrollContainer: {
        flexGrow: 1,
        paddingHorizontal: 30,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: colors.background.background,
    },
    loginContainer: {
        paddingHorizontal: 30,
        paddingTop: 0,
        paddingBottom: 5,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        width: '100%',
    },
    logo: {
        width: 240,
        height: 240,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        marginTop: 10,
        color: colors.green.success300,
        textAlign: 'center',
    },
    sectionLabel: {
        textAlign: 'center',
        color: colors.text.secondary,
        marginBottom: 10,
        fontSize: 20,
        fontWeight: '500',
    },
    inputStyle: {
        borderWidth: 1,
        padding: 15,
        borderRadius: 12,
        color: colors.text.main,
        borderColor: colors.green.detailA,
        backgroundColor: colors.background.white,
        marginBottom: 15,
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: colors.green.success300,
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    buttonText: {
        color: colors.background.white,
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    footer: {
        alignItems: 'center',
        width: '100%',
    },
    guestButton: {
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderRadius: 12,
        padding: 15,
        width: '100%',
        alignItems: 'center',
        marginBottom: 15,
    },
    toastOverlay: {
        position: 'absolute',
        left: 20,
        right: 20,
        top: 60,
        zIndex: 1000,
        backgroundColor: colors.error.red,
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
    },
    toastText: {
        color: colors.background.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    forgotPasswordContainer: {
        width: '100%',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    forgotPasswordText: {
        color: colors.green.success300,
        fontSize: 14,
        fontWeight: '600',
    },
    passwordInputContainer: {
        flexDirection: 'row',
        borderWidth: 1,
        borderRadius: 12,
        borderColor: colors.green.detailA,
        backgroundColor: colors.background.white,
        marginBottom: 15,
    },
    passwordTextInput: {
        flex: 1,
        padding: 15,
        color: colors.text.main,
        fontSize: 16,
    },

    iconStyle: {
        paddingHorizontal: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    globalKeyboard: {
        flex: 1,
    },
    scrollViewWrapper: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
