import { StyleSheet } from 'react-native';
import { Plant } from '../types/Plant';
import { Card } from './ui/card';
import { Heading } from './ui/heading';
import { Text } from './ui/text';


interface PlantListEntryProp {
    plant: Plant,
    onPress?: () => void;
}

export default function PlantListEntry({ plant, onPress }: PlantListEntryProp) {


    return (
        <Card size="md" variant="elevated" className="m-3" style={styles.card}>
            <Heading size="md" className="mb-1">
                {plant.Name}
            </Heading>
            <Text style={styles.text} size="sm">Species: {plant.Species}</Text>
            <Text style={styles.text} size="sm">Watering in: {plant.Days_until_watering} Days</Text>
            <Text style={styles.text} size="sm">Level: {plant.Level}</Text>
            <Text size="sm">Species: {plant.Species}</Text>
            <Text size="sm">Species: {plant.Species}</Text>
            <Text size="sm">Species: {plant.Species}</Text>
            <Text size="sm">Species: {plant.Species}</Text>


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
    }
});