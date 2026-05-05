import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plant } from '../../../database/types/Plants';
import { Card } from '../../ui/card';
import { Heading } from '../../ui/heading';
import { Text } from '../../ui/text';


interface PlantListEntryProp {
    plant: Plant;
    onPress?: () => void;
}

export default function PlantListEntry({ plant, onPress }: PlantListEntryProp) {
    return (
        <Link
            href={{
                pathname: '../../plants/plantDetails',
                params: { plantId: plant.id },
            }}
            push
            asChild
        >
            <Pressable>
                <Card size="md" variant="elevated" className="m-3" style={styles.card}>
                    <SafeAreaView style={styles.imageContainer}>
                        <Image
                            source={require('../../../../assets/images/userImages/plants/testImage1.png')}
                            alt='Your Plant'
                            style={styles.image}
                        >
                        </Image>
                    </SafeAreaView>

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
                </Card>
            </Pressable>
        </Link>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
    },
    text: {
        color: '#171717',
    },
    imageContainer: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#CADFC7',
        overflow: 'hidden',
        height: 150
    },
    image: {
        height: 100,
        width: 100,
        borderRadius: 100
    }
});
