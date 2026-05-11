import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Icon, SettingsIcon } from '../../components/ui/icon';
import { colors } from '../../constants/colors';
import HouseholdsScreen from '../households';

export default function SettingScreen() {
    const [showHouseholds, setShowHouseholds] = useState(false);

    if (showHouseholds) {
        return <HouseholdsScreen onBack={() => setShowHouseholds(false)} />;
    }

    return (
        <ThemedView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.placeholderCircle}>
                    <Icon
                        as={SettingsIcon}
                        size="xl"
                        color={colors.green.success700}
                    />
                </View>

                <ThemedText type="subtitle" style={styles.title}>
                    Settings
                </ThemedText>

                <ThemedText style={styles.description}>
                    Hier kommt später die Logik für die User Settings und
                    Achievemnts hin
                </ThemedText>

                <TouchableOpacity
                    style={styles.button}
                    onPress={() => setShowHouseholds(true)}
                >
                    <ThemedText style={styles.buttonText}>
                        Manage Households
                    </ThemedText>
                </TouchableOpacity>
            </View>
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
    button: {
        backgroundColor: colors.green.success700,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        marginTop: 20,
    },
    buttonText: {
        color: colors.background.white,
        fontSize: 16,
        textAlign: 'center',
    },
    iconStyle: {
        width: 70,
        height: 70,
    },
});
