import React, { useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../constants/colors';

const SPIKE_GIF = require('../../../../assets/images/tutorial/Spike.gif');

// Alle Tutorial-Schritte
const tutorialSteps = [
    'Hey! Hey du! Ja genau du! Du musst der Neue sein, oder? Mein Name ist Spike der Kaktus - und heute bin ich dein Guide für artgerechte Pflanzenpflege. Also: Hingesetzt, aufgepasst und Zettel raus!',
    'Erstmal brauchst du einen Haushalt. Entweder erstellst du selbst einen - dann bist du der Chef - oder du trittst mit Einladungscode einem bestehenden bei. So oder so: Willkommen im Club der Wurzelbuddies!',
    'Jetzt wird’s grün! Tippe auf das Kamerasymbol und wähle: Pflanze scannen (für Faule), Krankheit diagnostizieren (für Hypochonder) oder Daten händisch eingeben (für Kontroll-Freaks).',
    "Im Reiter 'Plants' siehst du alle deine Schützlinge. Leer? Keine Panik, Cowboy - du hast ja gerade erst angefangen!",
    'Im Homescreen (Haussymbol) siehst du Aufgaben und den Zustand deiner Pflanzen. Kümmere dich gut um sie - dann gibt’s coole Outfits. Sonnenbrille und Goldkette sind aber tabu!',
    'Das war’s! Jetzt bist du bereit für die grüne Welt. Merke dir: Pflanzen gehören zur Familie. Spike out!',
];

type TutorialScreenProps = {
    visible: boolean;
    onClose: () => void;
};

export const TutorialScreen = ({ visible, onClose }: TutorialScreenProps) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [displayedText, setDisplayedText] = useState('');
    const [animationinterval, setAnimationInterval] =
        useState<NodeJS.Timeout | null>(null);

    const handleCancelTutorial = () => {
        onClose();
    };

    // typing-Effekt für jede Sprechblase
    useEffect(() => {
        if (!visible) return;
        setCurrentStep(0);
        animateText(tutorialSteps[0]);
    }, [visible]);

    const animateText = (text: string) => {
        if (animationinterval) {
            clearInterval(animationinterval);
        }

        let i = 0;
        setDisplayedText('');
        const interval = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(text.substring(0, i + 1));
                i++;
            } else {
                clearInterval(interval);
            }
        }, 20); // typing Geschwindigkeit in ms pro Buchstabe
        setAnimationInterval(interval);
    };

    const nextStep = () => {
        if (animationinterval) {
            clearInterval(animationinterval);
            setDisplayedText(tutorialSteps[currentStep]);
            setAnimationInterval(null);
        }

        if (currentStep < tutorialSteps.length - 1) {
            setCurrentStep(currentStep + 1);
            animateText(tutorialSteps[currentStep + 1]);
        } else {
            onClose(); // tutorial beenden
        }
    };

    if (!visible) return null;

    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View style={styles.overlay}>
                <View style={styles.tutorialBox}>
                    <Image source={SPIKE_GIF} style={styles.spikeImage} />
                    <View style={styles.textContainer}>
                        <Text style={styles.tutorialText}>{displayedText}</Text>
                    </View>
                    <View style={styles.buttonRow}>
                        <Pressable
                            style={styles.cancelButton}
                            onPress={handleCancelTutorial}
                        >
                            <Text style={styles.cancelButtonText}>
                                Abbrechen
                            </Text>
                        </Pressable>
                        <Pressable style={styles.nextButton} onPress={nextStep}>
                            <Text style={styles.buttonText}>
                                {currentStep === tutorialSteps.length - 1
                                    ? 'Fertig!'
                                    : 'Weiter'}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tutorialBox: {
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 30,
        width: '90%',
        maxWidth: 500,
        alignItems: 'center',
    },
    spikeImage: {
        width: 150,
        height: 150,
        marginBottom: 15,
        resizeMode: 'contain',
    },
    textContainer: {
        marginBottom: 20,
        minHeight: 120,
    },
    tutorialText: {
        fontSize: 18,
        color: colors.text.main,
        textAlign: 'center',
        marginBottom: 20,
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
    nextButton: {
        backgroundColor: colors.green.success300,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 30,
        alignItems: 'center',
        width: '55%',
    },
    buttonText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },

    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 10,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 10,
        flex: 1,
        width: '35%',
        marginRight: 10,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: colors.green.success300,
        fontWeight: 'bold',
        fontSize: 16,
    },
});
