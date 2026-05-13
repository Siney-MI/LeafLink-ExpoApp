import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import Camera from './cameraScreen';

export default function CameraScreen() {
    return (
        <ThemedView style={styles.container}>
            <Camera />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
