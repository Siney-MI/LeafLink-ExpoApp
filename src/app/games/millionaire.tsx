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

    useEffect(() => {
        const fetchData = async () => {
            const db = getFirestore();
            const snapshot = await getDocs(collection(db, 'questions'));
            const loadedQuestions = snapshot.docs.map(
                (doc) => doc.data() as QuestionItem,
            );
            setQuestions(loadedQuestions.slice(0, 4));
        };

        fetchData();
    }, []);

    const currentQuestion = questions[currentIndex];

    const getAnswers = (question?: QuestionItem) => {
        if (!question) {
            return [];
        }

        const correct = question.correct_answer || '';
        const falseAnswers = Array.isArray(question.false_answers)
            ? question.false_answers
            : question.false_answers
              ? [question.false_answers]
              : Array.isArray(question.answers)
                ? question.answers.filter((item) => item !== correct)
                : [];

        const answers = [correct, ...falseAnswers].filter(
            (answer, index, array) => answer && array.indexOf(answer) === index,
        );

        return answers.slice(0, 4);
    };

    const answers = getAnswers(currentQuestion);

    const handleAnswer = (answer: string) => {
        setSelectedAnswer(answer);
        const correct = currentQuestion?.correct_answer || '';
        setFeedback(
            answer === correct ? 'Richtige Antwort' : 'Falsche Antwort',
        );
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
                                <Text style={styles.optionText}>{answer}</Text>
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
                                    Das Quiz ist beendet.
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
        backgroundColor: colors.background.background,
        borderRadius: 16,
        padding: 18,
        gap: 14,
        borderColor: colors.green.darkGreen,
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
        backgroundColor: colors.background.white,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: colors.green.darkGreen,
    },
    optionButtonSelected: {
        backgroundColor: colors.green.success300,
        borderColor: colors.green.darkGreen,
    },
    optionButtonPressed: {
        opacity: 0.8,
    },
    optionText: {
        color: colors.text.main,
        fontSize: 16,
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
        backgroundColor: colors.green.darkGreen,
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
