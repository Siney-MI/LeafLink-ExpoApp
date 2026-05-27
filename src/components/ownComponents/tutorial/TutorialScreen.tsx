import React, { useEffect, useState, useRef } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { colors } from '../../../constants/colors';
import { Animated } from 'react-native';

const SPIKE_GIF = require('../../../../assets/images/tutorial/Spike.gif');
const KOHL_GIF = require('../../../../assets/images/ani/Kohl.gif');

// Tutorial-Schritte + zugehörige Videos (einfach erweiterbar)
const tutorialSteps = [
    {
        text: 'Hey! Hey du! Ja genau du! Du musst der Neue sein, oder? Mein Name ist Spike der Kaktus - und heute bin ich dein Guide für artgerechte Pflanzenpflege. Also: Hingesetzt, aufgepasst und Zettel raus!',
        video: null, // kein Video für den Intro-Schritt
    },
    {
        text: 'Erstmal brauchst du einen Haushalt. Entweder erstellst du selbst einen - dann bist du der Chef - oder du trittst mit Einladungscode einem bestehenden bei. So oder so: Willkommen im Club der Wurzelbuddies!',
        video: require('../../../../assets/videos/tutorial/Step1.mp4'),
    },
    {
        text: 'Jetzt wird’s grün! Tippe auf das Kamerasymbol und wähle: Pflanze scannen, Krankheit diagnostizieren oder Daten händisch eingeben. Hast du alles eingetragen, kannst du deinem grünen Freund ein Aussehen spendieren!',
        video: require('../../../../assets/videos/tutorial/Step2.mp4'),
    },
    {
        text: "Im Reiter 'Plants' siehst du alle deine Schützlinge. Leer? Keine Panik, Cowboy - du hast ja gerade erst angefangen!",
        video: require('../../../../assets/videos/tutorial/Step3.mp4'),
    },
    {
        text: 'Im Homescreen (Haussymbol) siehst du Aufgaben und den Zustand deiner Pflanzen. Kümmere dich gut um sie - dann gibt’s coole Outfits für deine Wurzelfreunde. Sonnenbrille und Goldkette sind aber tabu!',
        video: require('../../../../assets/videos/tutorial/Step4.mp4'),
    },
    {
        text: 'Das war’s! Jetzt bist du bereit für die grüne Welt. Merke dir: Pflanzen gehören zur Familie. Spike out!',
        video: null, // kein Video für den letzten Schritt
    },
];

type TutorialScreenProps = {
    visible: boolean;
    onClose: () => void;
};

export const TutorialScreen = ({ visible, onClose }: TutorialScreenProps) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [displayedText, setDisplayedText] = useState('');
    const [animationInterval, setAnimationInterval] =
        useState<NodeJS.Timeout | null>(null);
    const videoRef = useRef<VideoRef | null>(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;

    const handleCancelTutorial = () => {
        if (videoRef.current) {
            videoRef.current.pause();
        }
        fadeAnim.setValue(0);
        onClose();
    };

    // Typing-Effekt + Video starten
    useEffect(() => {
        if (!visible) return;

        const animateTextLocal = (text: string) => {
            if (animationInterval) {
                clearInterval(animationInterval);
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
            }, 20);
            setAnimationInterval(interval);
        };

        setCurrentStep(0);
        animateTextLocal(tutorialSteps[0].text);

        if (tutorialSteps[0].video && videoRef.current) {
            const videoRefCurrent = videoRef.current;
            videoRefCurrent.resume();
            return () => {
                if (animationInterval) clearInterval(animationInterval);
                if (videoRefCurrent) videoRefCurrent.pause();
            };
        }
    }, [visible]);

    const animateText = (text: string) => {
        if (animationInterval) {
            clearInterval(animationInterval);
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
        }, 20);
        setAnimationInterval(interval);
    };

    const nextStep = async () => {
        if (animationInterval) {
            clearInterval(animationInterval);
            setDisplayedText(tutorialSteps[currentStep].text);
            setAnimationInterval(null);
        }

        // aktuelles Video pausieren
        if (videoRef.current) {
            await videoRef.current.pause();
        }

        fadeAnim.setValue(0);

        if (currentStep < tutorialSteps.length - 1) {
            const nextStepIndex = currentStep + 1;
            setCurrentStep(nextStepIndex);
            animateText(tutorialSteps[nextStepIndex].text);

            // Nächstes Video starten (falls vorhanden)
            if (tutorialSteps[nextStepIndex].video && videoRef.current) {
                await videoRef.current.seek(0);
                await videoRef.current.resume();
            }
        } else {
            onClose();
        }
    };

    if (!visible) return null;

    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View style={styles.overlay}>
                <View style={styles.tutorialBox}>
                    {(currentStep === 0 ||
                        currentStep === tutorialSteps.length - 1) && (
                        <Image source={SPIKE_GIF} style={styles.spikeImage} />
                    )}

                    {tutorialSteps[currentStep].video && (
                        <View style={styles.videoContainer}>
                            <Animated.View
                                style={[
                                    styles.video,
                                    {
                                        opacity: fadeAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [1, 0],
                                        }),
                                    },
                                    {
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    },
                                ]}
                            >
                                <Image
                                    source={KOHL_GIF}
                                    style={[
                                        {
                                            width: '100%',
                                            height: '100%',
                                            resizeMode: 'cover',
                                            opacity: 0.5,
                                        },
                                    ]}
                                />
                            </Animated.View>

                            <Animated.View
                                style={{ ...styles.video, opacity: fadeAnim }}
                            >
                                <Video
                                    ref={videoRef}
                                    source={tutorialSteps[currentStep].video!}
                                    rate={1.0}
                                    volume={1.0}
                                    muted={true}
                                    resizeMode="cover"
                                    paused={false}
                                    repeat={true}
                                    onLoad={() => {
                                        Animated.timing(fadeAnim, {
                                            toValue: 1,
                                            duration: 2000,
                                            useNativeDriver: true,
                                        }).start();
                                    }}
                                    onError={(error) =>
                                        console.error('Video Error:', error)
                                    }
                                    style={styles.video}
                                />
                            </Animated.View>
                        </View>
                    )}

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
        padding: 10,
        width: '95%',
        maxWidth: 550,
        alignItems: 'center',
    },
    spikeImage: {
        width: 180,
        height: 180,
        marginBottom: 15,
        resizeMode: 'contain',
    },
    videoContainer: {
        width: '100%',
        aspectRatio: 9 / 16,
        height: 500,
        marginBottom: 15,
        borderRadius: 10,
        overflow: 'hidden',
    },
    video: {
        width: '100%',
        height: '100%',
    },
    textContainer: {
        marginBottom: 10,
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
