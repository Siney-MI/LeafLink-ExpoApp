import {
    collection,
    DocumentData,
    getDocs,
    getFirestore,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';

export default function GamesScreen() {
    const [questions, setquestions] = useState<DocumentData[]>([]);
    useEffect(() => {
        // Fetch data from Firestore when the component mounts
        const fetchData = async () => {
            const db = getFirestore();
            const questionSnapshot = await getDocs(collection(db, 'questions'));
            setquestions(questionSnapshot.docs.map((doc) => doc.data()));
            console.log(questions);
            console.log(questions[0]?.false_answers);
        };
        fetchData();
    }, []);
    return (
        <ThemedView style={styles.container}>
            <Text>Bald könnt ihr euch hier über Games freuen!</Text>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
