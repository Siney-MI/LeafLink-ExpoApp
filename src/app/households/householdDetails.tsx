
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { Card } from '../../components/ui/card';
import { Heading } from '../../components/ui/heading';
import { Spinner } from '../../components/ui/spinner';
import { Text } from '../../components/ui/text';
import { colors } from '../../constants/colors';
import { Household } from '../../database/types/Households';
import { HouseholdService } from '../../services/households/householdService';

export default function HouseholdScreen() {
    const params = useLocalSearchParams<{ householdId: string }>();

    const [household, setHousehold] = useState<Household>();
    const [loading, setLoading] = useState(true);



    useEffect(() => {
        const unsubscribe = HouseholdService.observeHousehold(params.householdId, (fetchedHousehold) => {
            if (fetchedHousehold) {
                setHousehold(fetchedHousehold);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [params.householdId]);

    // loading
    if (loading) {
        return <Spinner size="large" color="grey" />;
    }

    // failed to load
    if (!household) {
        return <ThemedText>Could not find your household :/</ThemedText>;
    }

    return (
        <Card size="md" variant="elevated" className="m-3" style={styles.card}>
            <Heading size="md" className="mb-1">
                {household.household_name}
            </Heading>
            <Text style={styles.text} size="sm">
                household_id: {household.household_id}
            </Text>
            <Text style={styles.text} size="sm">
                household_password: {household.household_password}
            </Text>
            <Text style={styles.text} size="sm">
                rooms: {household.rooms.join(', ')}
            </Text>
            <Text style={styles.text} size="sm">
                members: {household.members.join(', ')}
            </Text>
            <Text style={styles.text} size="sm">
                owner: {household.owner}
            </Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#25292e',
        margin: 8,
        padding: 16,
        borderRadius: 8,
    },
    text: {
        color: colors.background.white,
    },
});
