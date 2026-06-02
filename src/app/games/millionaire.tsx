import {
    collection,
    DocumentData,
    getDocs,
    getFirestore,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';

type QuestionItem = DocumentData & {
    question?: string;
    false_answers?: string[] | string;
    correct_answer?: string;
};

export default function MillionaireScreen() {
    const [questions, setQuestions] = useState<QuestionItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [correctCount, setCorrectCount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            const db = getFirestore();
            const snapshot = await getDocs(collection(db, 'questions'));
            const loadedQuestions = snapshot.docs.map(
                (doc) => doc.data() as QuestionItem,
            );
            setQuestions(loadedQuestions);
        };

        fetchData();
    }, []);

    const currentQuestion = questions[currentIndex];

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

        const answers = [correct, ...falseAnswers].filter(
            (answer, index, array) => array.indexOf(answer) === index,
        );

        return answers.sort(() => Math.random() - 0.5); // Zufällige Reihenfolge der Antworten
    };

    const answers = getAnswers(currentQuestion);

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
        }
    };

    const handleNext = () => {
        setSelectedAnswer(null);
        setFeedback(null);
        setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
    };

    return (
        <ThemedView style={styles.container}>
            <Text style={styles.title}>Wer wird Millionär</Text>
            {!questions.length ? (
                <Text style={styles.loadingText}>Fragen werden geladen...</Text>
            ) : (
                <View style={styles.quizCard}>
                    <Text style={styles.questionCounter}>
                        Frage {currentIndex + 1} von {questions.length}
                    </Text>
                    <Text style={styles.questionText}>
                        {currentQuestion?.question || 'Keine Frage verfügbar'}
                    </Text>

                    <View style={styles.options}>
                        {answers.map((answer) => (
                            <Pressable
                                key={answer}
                                style={({ pressed }) => [
                                    styles.optionButton,
                                    selectedAnswer === answer &&
                                        styles.optionButtonSelected,
                                    pressed && styles.optionButtonPressed,
                                ]}
                                onPress={() => handleAnswer(answer)}
                                disabled={Boolean(selectedAnswer)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        selectedAnswer === answer &&
                                            styles.optionTextSelected,
                                    ]}
                                >
                                    {answer}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    {feedback ? (
                        <View style={styles.feedbackRow}>
                            <Text style={styles.feedbackText}>{feedback}</Text>
                            {currentIndex < questions.length - 1 ? (
                                <Pressable
                                    style={styles.nextButton}
                                    onPress={handleNext}
                                >
                                    <Text style={styles.nextButtonText}>
                                        Nächste Frage
                                    </Text>
                                </Pressable>
                            ) : (
                                <Text style={styles.endText}>
                                    Das Quiz ist beendet. Du hast {correctCount}{' '}
                                    von {questions.length} Fragen richtig
                                    beantwortet.
                                </Text>
                            )}
                        </View>
                    ) : null}
                </View>
            )}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: colors.background.background,
    },
    title: {
        color: colors.text.main,
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 16,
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
    },
    questionCounter: {
        color: colors.text.secondary,
        fontSize: 14,
    },
    questionText: {
        color: colors.text.main,
        fontSize: 18,
        fontWeight: '600',
    },
    options: {
        gap: 10,
    },
    optionButton: {
        backgroundColor: colors.green.lightGreen,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colors.green.success300,
        borderStyle: 'solid',
        shadowColor: colors.text.main,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 2,
    },
    optionButtonSelected: {
        backgroundColor: colors.green.success300,
        borderColor: colors.green.darkGreen,
    },
    optionButtonPressed: {
        opacity: 0.9,
    },
    optionText: {
        color: colors.green.darkGreen,
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    optionTextSelected: {
        color: colors.background.white,
    },
    feedbackRow: {
        marginTop: 12,
        gap: 10,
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
});
