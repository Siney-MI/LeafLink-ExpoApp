import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Spinner } from '../../components/ui/spinner';


export default function PlantsScreen() {
    const [loading, setLoading] = useState(true);


    // if (loading) {
    //     return <Spinner size="large" color="grey" />;
    // }


    return (
        <ThemedView style={styles.container}>
            <ThemedText style={styles.text}>Mein Garten</ThemedText>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#25292e',
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: '#fff',
    },
});
