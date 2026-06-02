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
import renderTamagotchi from '../../utils/renderTamagotchi';

export default function GamesScreen() {
    const [questions, setquestions] = useState<DocumentData[]>([]);
    const [tamagotchi, setTamagotchi] = useState<React.ReactNode>(null);

    useEffect(() => {
        // Fetch data from Firestore when the component mounts
        const fetchData = async () => {
            const db = getFirestore();
            const questionSnapshot = await getDocs(collection(db, 'questions'));
            setquestions(questionSnapshot.docs.map((doc) => doc.data()));
            console.log(questions);
            console.log(questions[0]?.false_answers);
        };
        // const fetchTamagotchi = async () => {
        //     setTamagotchi(
        //         renderTamagotchi(
        //             'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584637/Vase1_pjszrw.png',
        //             'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565554/bonsai_ehnve4.png',
        //             'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565789/eyes1_egyf1a.png',
        //             'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565762/mouth1_l43lzb.png',
        //             null,
        //             null,
        //         ),
        //     );
        // };

        fetchData();
        //fetchTamagotchi();
    }, []);
    return (
        <ThemedView style={styles.container}>
            <Text>Bald könnt ihr euch hier über Games freuen!</Text>
            {tamagotchi}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
