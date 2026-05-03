import * as Device from 'expo-device';
import { useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '../components/animated-icon';
import { HintRow } from '../components/hint-row';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { WebBadge } from '../components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '../constants/theme';

import { HouseholdModal } from '../components/ownComponents/houseHoldDialog';
import { db } from '../database/schema';

function getDevMenuHint() {
    if (Platform.OS === 'web') {
        return <ThemedText type="small">use browser devtools</ThemedText>;
    }
    if (Device.isDevice) {
        return (
            <ThemedText type="small">
                shake device or press <ThemedText type="code">m</ThemedText> in
                terminal
            </ThemedText>
        );
    }
    const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
    return (
        <ThemedText type="small">
            press <ThemedText type="code">{shortcut}</ThemedText>
        </ThemedText>
    );
}

export default function HomeScreen() {
    const [loggedIn, setLoggedIn] = useState(false); // Simulierter Login-Status
    const [lastMessage, setLastMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const testAddDocument = async () => {
        setLoading(true);
        setError(null);
        try {
            await db.connectionTests.add({
                message: `Hallo Dino`,
                timestamp: new Date(),
            });
        } catch (err: any) {
            console.error('Firestore Write Error:', err);
            setError(`Write Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                {!loggedIn && (
                    <HouseholdModal
                        isVisible={!loggedIn}
                        onClose={() => setLoggedIn(true)}
                        userId={'exampleUserId'}
                    />
                )}
                <ThemedView style={styles.heroSection}>
                    <AnimatedIcon />
                    <ThemedText type="subtitle" style={styles.title}>
                        Firestore Connection Test
                    </ThemedText>
                </ThemedView>

                <ThemedView
                    type="backgroundElement"
                    style={styles.stepContainer}
                >
                    <ThemedText type="smallBold">Connection Status:</ThemedText>
                    {error ? (
                        <ThemedText style={{ color: '#ff4444' }}>
                            {error}
                        </ThemedText>
                    ) : (
                        <ThemedText type="code" style={styles.lastMessage}>
                            {lastMessage || 'Connecting...'}
                        </ThemedText>
                    )}

                    <TouchableOpacity
                        onPress={testAddDocument}
                        disabled={loading}
                        style={[styles.button, loading && { opacity: 0.5 }]}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <ThemedText style={styles.buttonText}>
                                Add Test Document
                            </ThemedText>
                        )}
                    </TouchableOpacity>
                </ThemedView>

                <ThemedView
                    type="backgroundElement"
                    style={styles.stepContainer}
                >
                    <HintRow
                        title="Collection"
                        hint={
                            <ThemedText type="code">connectionTests</ThemedText>
                        }
                    />
                    <HintRow title="Dev tools" hint={getDevMenuHint()} />
                </ThemedView>

                {Platform.OS === 'web' && <WebBadge />}
            </SafeAreaView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: Spacing.four,
        alignItems: 'center',
        gap: Spacing.three,
        paddingBottom: BottomTabInset + Spacing.three,
        maxWidth: MaxContentWidth,
    },
    heroSection: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        paddingHorizontal: Spacing.four,
        gap: Spacing.four,
    },
    title: {
        textAlign: 'center',
    },
    lastMessage: {
        marginVertical: Spacing.two,
        padding: Spacing.two,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: Spacing.one,
    },
    button: {
        backgroundColor: '#3c87f7',
        paddingVertical: Spacing.two,
        paddingHorizontal: Spacing.four,
        borderRadius: Spacing.two,
        alignItems: 'center',
        marginTop: Spacing.two,
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: '600',
    },
    stepContainer: {
        gap: Spacing.two,
        alignSelf: 'stretch',
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.four,
        borderRadius: Spacing.four,
    },
});
