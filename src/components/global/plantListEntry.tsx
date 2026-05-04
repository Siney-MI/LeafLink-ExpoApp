import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Button, ButtonText } from '../../components/ui/button';
import { Card } from '../ui/card';
import { Heading } from '../ui/heading';
import { Text } from '../ui/text';
import { Plant } from '../../database/types/Plants';


interface PlantListEntryProp {
    plant: Plant;
    onPress?: () => void;
}

export default function PlantListEntry({ plant, onPress }: PlantListEntryProp) {
    return (
        <Card size="md" variant="elevated" className="m-3" style={styles.card}>
            <Heading size="md" className="mb-1">
                {plant.Name}
            </Heading>
            <Text style={styles.text} size="sm">
                Species: {plant.Species}
            </Text>
            <Text style={styles.text} size="sm">
                Watering in: {plant.Days_until_watering} Days
            </Text>
            <Text style={styles.text} size="sm">
                Level: {plant.Level}
            </Text>
            {/* <Link
                href={{
                    pathname: '../../(tabs)/plants/plant',
                    params: { plantId: plant.id },
                }}
                push
                asChild
            >
                <Button variant="solid" size="md" action="primary">
                    <ButtonText>Click me</ButtonText>
                </Button>
            </Link> */}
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
        color: '#fff',
    },
});
