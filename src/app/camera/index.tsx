import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import Camera from './cameraScreen';
import ChooseScreen from './chooseScreen';

export default function CameraScreen() {
    return (
        <ThemedView style={styles.container}>
            <ChooseScreen />
            {/* <Camera /> */}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
