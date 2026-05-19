import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Card } from '../../components/ui/card';
import { Heading } from '../../components/ui/heading';
import { Spinner } from '../../components/ui/spinner';
import { Text } from '../../components/ui/text';
import { colors } from '../../constants/colors';
import { useAuth } from '../../context/auth-context';
import { Household } from '../../database/types/Households';

export default function HouseholdsScreen({ onBack }: { onBack?: () => void }) {
    const [loading, setLoading] = useState(true);
    const [households, setHouseholds] = useState<Household[]>([]);

    const db = getFirestore();
    const { user } = useAuth();

    const loadHouseholds = useCallback(async () => {
        try {
            const householdsData =
                await AsyncStorage.getItem('@userHouseholds');
            if (householdsData) {
                const parsed = JSON.parse(householdsData);
                const householdIds = Array.isArray(parsed)
                    ? parsed
                          .map((h: any) =>
                              typeof h === 'string' ? h : h.householdId,
                          )
                          .filter(Boolean)
                    : [];

                const householdsWithData = await Promise.all(
                    householdIds.map(async (id: string) => {
                        try {
                            const q = query(
                                collection(db, 'houses'),
                                where('household_id', '==', id),
                            );
                            const querySnapshot = await getDocs(q);
                            if (!querySnapshot.empty) {
                                const householdDoc = querySnapshot.docs[0];
                                const data = householdDoc.data();
                                if (data?.members?.includes(user?.uid)) {
                                    return {
                                        id: householdDoc.id,
                                        ...data,
                                    } as Household;
                                }
                            }
                            return null;
                        } catch (error) {
                            console.error(
                                'Error loading household:',
                                id,
                                error,
                            );
                            return null;
                        }
                    }),
                );
                setHouseholds(
                    householdsWithData.filter((h) => h !== null) as Household[],
                );
            } else {
                setHouseholds([]);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error loading households:', error);
            setHouseholds([]);
            setLoading(false);
        }
    }, [user, db]);

    useEffect(() => {
        loadHouseholds();
    }, [loadHouseholds]);

    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    return (
        <ThemedView
            style={{ flex: 1, backgroundColor: colors.background.background }}
        >
            <View style={{ padding: 20 }}>
                {onBack && (
                    <TouchableOpacity
                        onPress={onBack}
                        style={{ marginBottom: 10 }}
                    >
                        <ThemedText style={{ color: colors.text.main }}>
                            ← Back
                        </ThemedText>
                    </TouchableOpacity>
                )}
                <ThemedText style={styles.title}>My Households</ThemedText>
            </View>

            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 20 }}
                data={households}
                keyExtractor={(household) => household.id}
                renderItem={({ item }) => (
                    <Link
                        href={{
                            pathname: './householdDetails',
                            params: { householdId: item.id },
                        }}
                        asChild
                    >
                        <TouchableOpacity>
                            <Card
                                size="md"
                                variant="elevated"
                                className="m-3"
                                style={styles.card}
                            >
                                <Heading size="md" className="mb-1">
                                    {item.household_name}
                                </Heading>
                                <Text style={styles.text} size="sm">
                                    household_id: {item.household_id}
                                </Text>
                                <Text style={styles.text} size="sm">
                                    household_password:{' '}
                                    {item.household_password}
                                </Text>
                                <Text style={styles.text} size="sm">
                                    rooms: {item.rooms.join(', ')}
                                </Text>
                                <Text style={styles.text} size="sm">
                                    members: {item.members.join(', ')}
                                </Text>
                                <Text style={styles.text} size="sm">
                                    owner: {item.owner}
                                </Text>
                            </Card>
                        </TouchableOpacity>
                    </Link>
                )}
                ListEmptyComponent={
                    <ThemedText>No households found</ThemedText>
                }
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    title: {
        color: colors.text.main,
        fontSize: 30,
        paddingInline: 20,
        paddingBlock: 15,
    },
    card: {
        backgroundColor: colors.background.background,
        margin: 8,
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: colors.text.main,
    },
});
