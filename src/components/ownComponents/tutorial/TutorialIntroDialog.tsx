import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Modal } from 'react-native';
import { colors } from '../../../constants/colors';

type TutorialIntroDialogProps = {
    visible: boolean;
    onAccept: () => void;
    onDecline: () => void;
};

export const TutorialIntroDialog = ({
    visible,
    onAccept,
    onDecline,
}: TutorialIntroDialogProps) => {
    const [displayedText, setDisplayedText] = useState('');
    const fullText =
        'Howdy Pflanzenfreund, hättest du Interesse an einer Einführung in die App?';
    const [showButtons, setShowButtons] = useState(false);

    // typing-Effekt für den Text
    useEffect(() => {
        if (!visible) return;
        setDisplayedText('');
        setShowButtons(false);
        let i = 0;
        const interval = setInterval(() => {
            if (i < fullText.length) {
                setDisplayedText(fullText.substring(0, i + 1));
                i++;
            } else {
                clearInterval(interval);
                setShowButtons(true);
            }
        }, 40); // 60ms pro Buchstabe
        return () => clearInterval(interval);
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View style={styles.overlay}>
                <View style={styles.dialogBox}>
                    <View style={styles.textContainer}>
                        <Text style={styles.dialogText}>{displayedText}</Text>
                    </View>
                    {showButtons && (
                        <View style={styles.buttonContainer}>
                            <Pressable
                                style={styles.acceptButton}
                                onPress={onAccept}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        { color: colors.background.white },
                                    ]}
                                >
                                    Sicher
                                </Text>
                            </Pressable>
                            <Pressable
                                style={styles.declineButton}
                                onPress={onDecline}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        { color: colors.green.success300 },
                                    ]}
                                >
                                    Nein danke
                                </Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dialogBox: {
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 20,
        width: '80%',
        maxWidth: 400,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    spikeImage: {
        width: 150,
        height: 150,
        marginBottom: 15,
        resizeMode: 'contain',
    },
    textContainer: {
        marginBottom: 20,
        minHeight: 60,
        width: '100%',
        alignItems: 'center',
    },
    dialogText: {
        fontSize: 18,
        color: colors.text.main,
        textAlign: 'center',
        backgroundColor: '#f0f8ff',
        padding: 15,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#add8e6',
        marginHorizontal: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    acceptButton: {
        backgroundColor: colors.green.success300,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 20,
        marginHorizontal: 5,
        flex: 1,
        alignItems: 'center',
    },
    declineButton: {
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 20,
        marginHorizontal: 5,
        flex: 1,
        alignItems: 'center',
    },
    buttonText: {
        fontWeight: 'bold',
        fontSize: 16,
    },
});
