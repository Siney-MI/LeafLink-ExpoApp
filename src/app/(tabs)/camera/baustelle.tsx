import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../../constants/colors';

export default function BaustelleScreen() {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={[
                styles.container,
                { paddingTop: insets.top, paddingBottom: insets.bottom },
            ]}
        >
            <View style={styles.content}>
                <Text style={styles.title}>Sorry!</Text>
                <Text style={styles.subtitle}>
                    An diesem Feature bauen wir aktuell noch.
                </Text>

                <View style={styles.gifWrapper}>
                    <Image
                        source={require('../../../../assets/images/ani/Kohl.gif')}
                        style={styles.gifStyle}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.text.main,
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: colors.text.secondary,
        textAlign: 'center',
    },
    gifWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 30,
    },
    gifStyle: {
        width: 280,
        height: 280,
    },
});
