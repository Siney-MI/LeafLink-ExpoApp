import {
    collection,
    DocumentData,
    getDocs,
    getFirestore,
} from '@react-native-firebase/firestore';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Tamagotchi } from '../../components/ownComponents/tamagotchi';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { Plant } from '../../database/types/Plants';
import { Amber } from '../../utils/renderTamagotchi';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import saveAmber from './saveAmber';

type QuestionItem = DocumentData & {
    question?: string;
    false_answers?: string[] | string;
    correct_answer?: string;
};

type AnswerOption = {
    label: string;
    isCorrect: boolean;
};

export default function MillionaireScreen() {
    const [questions, setQuestions] = useState<QuestionItem[]>([]);
    const [questionsTier2, setQuestionsTier2] = useState<QuestionItem[]>([]);
    const [questionsTier3, setQuestionsTier3] = useState<QuestionItem[]>([]);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [correctCount, setCorrectCount] = useState(0);
    const [baerenstein, setBaerenstein] = useState(0);

    const [answers, setAnswers] = useState<AnswerOption[]>([]);
    const [gameOver, setGameOver] = useState(false);

    const { plant: plantString } = useLocalSearchParams<{ plant: string }>();
    const plant: Plant = plantString ? JSON.parse(plantString) : null;

    const router = useRouter();
    const insets = useSafeAreaInsets();

    useFocusEffect(
        // damit bei appstart nicht unnötig als default das quiz geladen wird
        useCallback(() => {
            const fetchData = async () => {
                const db = getFirestore();
                const snapshot = await getDocs(collection(db, 'questions'));
                const loadedQuestions = snapshot.docs.map(
                    (doc) => doc.data() as QuestionItem,
                );
                setQuestions(loadedQuestions.sort(() => Math.random() - 0.5));

                const snapshot2 = await getDocs(
                    collection(db, 'questionsTier2'),
                );
                const loadedQuestionsTier2 = snapshot2.docs.map(
                    (doc) => doc.data() as QuestionItem,
                );
                setQuestionsTier2(
                    loadedQuestionsTier2.sort(() => Math.random() - 0.5),
                );

                const snapshot3 = await getDocs(
                    collection(db, 'questionsTier3'),
                );
                const loadedQuestionsTier3 = snapshot3.docs.map(
                    (doc) => doc.data() as QuestionItem,
                );
                setQuestionsTier3(
                    loadedQuestionsTier3.sort(() => Math.random() - 0.5),
                );
            };

            fetchData();

            return () => {
                // damit Spiel resettet wird wenn Seite nicht mehr anfokussiert wird
                setQuestions([]);
                setQuestionsTier2([]);
                setQuestionsTier3([]);
                setCurrentIndex(0);
                setSelectedAnswer(null);
                setFeedback(null);
                setCorrectCount(0);
                setBaerenstein(0);
                setAnswers([]);
            };
        }, []),
    );

    const allQuestions = [
        ...questions.slice(0, 3),
        ...questionsTier2.slice(0, 3),
        ...questionsTier3.slice(0, 4),
    ];
    const currentQuestion = allQuestions[currentIndex];

    useEffect(() => {
        if (currentQuestion) {
            setAnswers(getAnswers(currentQuestion));
        }
    }, [currentIndex, allQuestions.length]);

    const getAnswers = (question?: QuestionItem) => {
        if (!question) {
            return [];
        }

        const correct = question.correct_answer || '';
        let falseAnswers: string[] = [];

        if (Array.isArray(question.false_answers)) {
            falseAnswers = question.false_answers;
        } else if (question.false_answers) {
            falseAnswers = [question.false_answers];
        }

        const answers: AnswerOption[] = [
            { label: correct, isCorrect: true },
            ...falseAnswers.map((a) => ({ label: a, isCorrect: false })),
        ];

        return answers.sort(() => Math.random() - 0.5); // Zufällige Reihenfolge der Antworten
    };

    const handleAnswer = (answer: string) => {
        setSelectedAnswer(answer);
        const correct = currentQuestion?.correct_answer || '';
        setFeedback(
            answer === correct
                ? 'Korrekt!'
                : 'Falsch! Die richtige Antwort ist: ' + correct,
        );
        if (answer === correct) {
            setCorrectCount((prev) => prev + 1);

            if (currentIndex < 3) {
                setBaerenstein((prev) => prev + 1);
            } else if (currentIndex >= 3 && currentIndex < 6) {
                setBaerenstein((prev) => prev + 2);
            } else if (
                currentIndex >= 6 &&
                currentIndex < allQuestions.length
            ) {
                setBaerenstein((prev) => prev + 5);
            } else if (currentIndex == 10) {
                setBaerenstein((prev) => prev + 6);
            }
        } else {
            setGameOver(true);
        }
    };

    const handleExit = () => {
        saveAmber(baerenstein);
        router.back();
    };

    const handleFinish = () => {
        saveAmber(baerenstein);
        router.back();
    };

    const handleNext = () => {
        setSelectedAnswer(null);
        setFeedback(null);
        setCurrentIndex((prev) => Math.min(prev + 1, allQuestions.length - 1));
    };

    return (
        <ThemedView
            style={[
                styles.container,
                {
                    paddingTop: Math.max(insets.top, 16),
                    paddingBottom: Math.max(insets.bottom + 65, 90),
                },
            ]}
        >
            <View style={styles.headerRow}>
                <Text style={styles.title}>Quiz-Duell</Text>

                <View style={[styles.amberBadge, { gap: 8 }]}>
                    <Text style={styles.amberCountText}>{baerenstein}</Text>
                    <View style={styles.amberIconWrapper}>
                        <Amber />
                    </View>
                </View>
            </View>

            <View style={styles.imageContainer}>
                {/* Platzhalter oder dein Image */}
                {currentIndex < questions.length && (
                    <Text style={styles.questionCounter}>Runde 1</Text>
                )}

                {currentIndex >= questions.length &&
                    currentIndex < questions.length + questionsTier2.length && (
                        <Text style={styles.questionCounter}>Runde 2</Text>
                    )}

                {currentIndex >= questions.length + questionsTier2.length &&
                    currentIndex < allQuestions.length && (
                        <Text style={styles.questionCounter}>Runde 3</Text>
                    )}
            </View>
            <View style={styles.tamagotchi}>
                <Tamagotchi plant={plant}></Tamagotchi>
            </View>
            {!allQuestions.length ? (
                <Text style={styles.loadingText}>Fragen werden geladen...</Text>
            ) : (
                <View style={[styles.quizCard]}>
                    <Text style={styles.questionCounter}>
                        Frage {currentIndex + 1} von {allQuestions.length}
                    </Text>
                    <Text style={styles.questionText}>
                        {currentQuestion?.question || 'Keine Frage verfügbar'}
                    </Text>

                    <View style={styles.options}>
                        {answers.map((answer) => (
                            <TouchableOpacity
                                key={answer.label}
                                style={[
                                    styles.optionButton,
                                    selectedAnswer === answer.label &&
                                        answer.isCorrect &&
                                        styles.optionButtonCorrectSelected,
                                    selectedAnswer === answer.label &&
                                        !answer.isCorrect &&
                                        styles.optionButtonFalseSelected,
                                ]}
                                onPress={() => handleAnswer(answer.label)}
                                disabled={Boolean(selectedAnswer)}
                            >
                                <Text
                                    style={
                                        selectedAnswer === answer.label
                                            ? styles.optionTextSelected
                                            : styles.optionText
                                    }
                                >
                                    {answer.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {feedback ? (
                        <View style={styles.feedbackRow}>
                            <Text style={styles.feedbackText}>{feedback}</Text>
                            {currentIndex < allQuestions.length - 1 &&
                            !gameOver ? (
                                <Pressable
                                    style={styles.nextButton}
                                    onPress={handleNext}
                                >
                                    <Text style={styles.nextButtonText}>
                                        Nächste Frage
                                    </Text>
                                </Pressable>
                            ) : null}
                        </View>
                    ) : null}
                </View>
            )}

            <Modal
                visible={
                    gameOver ||
                    (currentIndex === allQuestions.length - 1 &&
                        Boolean(selectedAnswer))
                }
                transparent
                animationType="fade"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>
                            {gameOver
                                ? `Falsch! Die richtige Antwort ist: ${currentQuestion.correct_answer}`
                                : 'Glückwunsch!'}
                        </Text>

                        <Text style={styles.endText}>
                            Das Quiz ist beendet. Du hast {correctCount} von{' '}
                            {allQuestions.length} Fragen richtig beantwortet.
                        </Text>

                        <Text style={styles.modalText}>
                            Du hast {baerenstein} Bernstein gesammelt!
                        </Text>

                        <Pressable
                            style={styles.modalButton}
                            onPress={gameOver ? handleExit : handleFinish}
                        >
                            <Text style={styles.modalButtonText}>
                                {gameOver ? 'Quiz verlassen' : 'Quiz beenden'}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: colors.background.background,
        paddingBottom: 90,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    title: {
        color: colors.text.main,
        fontSize: 24,
        fontWeight: '700',
        flex: 1,
    },
    amberBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.green.lightGreen,
        gap: 6,
    },
    amberCountText: {
        color: colors.text.main,
        fontSize: 14,
        fontWeight: '700',
    },
    amberIconWrapper: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: colors.text.secondary,
        fontSize: 16,
    },
    quizCard: {
        backgroundColor: colors.background.white,
        borderRadius: 16,
        padding: 20,
        gap: 14,
        borderWidth: 1,
        borderColor: colors.green.lightGreen,
        shadowColor: colors.text.main,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        marginTop: 'auto',
        zIndex: 2,
        alignItems: 'stretch',
    },
    questionCounter: {
        color: colors.text.secondary,
        fontSize: 14,
        textAlign: 'left',
        width: '100%',
    },
    questionText: {
        color: colors.text.main,
        fontSize: 15,
        fontWeight: '500',
    },
    options: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    optionButton: {
        width: '48%',
        backgroundColor: colors.green.lightGreen,
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderStyle: 'solid',
        shadowColor: colors.text.main,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 2,
    },
    optionButtonCorrectSelected: {
        backgroundColor: colors.green.success300,
        borderColor: colors.green.darkGreen,
    },
    optionButtonFalseSelected: {
        backgroundColor: colors.error.red,
        borderColor: colors.background.background,
    },
    optionButtonPressed: {
        opacity: 0.9,
    },
    optionText: {
        color: colors.green.darkGreen,
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
    optionTextSelected: {
        color: colors.background.white,
        textAlign: 'center',
    },
    feedbackRow: {
        marginTop: 12,
        gap: 10,
        flexDirection: 'column',
        alignItems: 'flex-start',
    },
    feedbackText: {
        color: colors.text.main,
        fontSize: 16,
        fontWeight: '600',
    },
    nextButton: {
        backgroundColor: colors.green.success700,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignSelf: 'flex-start',
    },
    nextButtonText: {
        color: colors.background.background,
        fontSize: 15,
        fontWeight: '700',
    },
    endText: {
        color: colors.text.secondary,
        fontSize: 15,
    },
    imageContainer: {
        alignItems: 'center',
        marginVertical: 10,
    },

    tamagotchiWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
        width: '100%',
    },

    tamagotchi: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top: '25%', // Setzt Tamagotchi ins obere Viertel
        left: 0,
        right: 0,
        zIndex: 1,
    },

    roundBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        color: colors.background.white,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        fontSize: 12,
    },

    //////////////////// modal

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 28,
        width: '100%',
        gap: 16,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text.main,
    },
    modalText: {
        fontSize: 16,
        color: colors.text.secondary,
        textAlign: 'center',
    },
    modalButton: {
        backgroundColor: colors.green.success700,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 28,
    },
    modalButtonText: {
        color: colors.background.white,
        fontWeight: '700',
        fontSize: 16,
    },

    ///////////////

    amberContainer: {
        position: 'absolute',
        top: 20,
        right: -60,
        width: 150,
        height: 150,
        flexDirection: 'row',
        alignItems: 'center',
    },
});
