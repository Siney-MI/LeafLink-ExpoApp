import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons.';
import Camera from './cameraScreen';

export default function CameraScreen() {
    return (
        <ThemedView style={styles.container}>
            {/* <View style={styles.content}>
                <View style={styles.placeholderCircle}>
                    <Icons.camera.Lib
                        name={Icons.camera.name}
                        size={70}
                        color={colors.green.success300}
                    />
                </View>

                <ThemedText type="subtitle" style={styles.title}>
                    Kamera
                </ThemedText>

                <ThemedText style={styles.description}>
                    Hier kommt später die Logik für die Pflanzen-Erkennung hin
                </ThemedText>
            </View> */}
            <Camera />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    placeholderCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.background.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
        borderColor: colors.green.detailA,
        borderStyle: 'dashed',
    },
    title: {
        color: colors.text.main,
        marginBottom: 10,
    },
    description: {
        textAlign: 'center',
        color: colors.text.secondary,
        paddingHorizontal: 40,
    },
    iconStyle: {
        width: 70,
        height: 70,
    },
});
