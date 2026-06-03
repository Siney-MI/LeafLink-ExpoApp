import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { ThemedView } from '../../../components/themed-view';
import { colors } from '../../../constants/colors';

export default function GamesScreen() {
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
