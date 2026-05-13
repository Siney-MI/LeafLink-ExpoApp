import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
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
                <Card
                    size="md"
                    variant="elevated"
                    className="m-3"
                    style={styles.card}
                >
                    <View style={styles.imagesContainer}>
                        <Image
                            source={require('../../../../assets/images/userImages/tamagotchi/testTamagotchi1.png')}
                            alt="Your Plant"
                            style={styles.profileImage}
                        ></Image>

                        <Image
                            source={require('../../../../assets/images/userImages/plants/testImage1.png')}
                            alt="Your Plant"
                            style={styles.rectangleImage}
                        ></Image>
                    </View>

                    <Heading size="md" className="mb-1">
                        {plant.Name}
                    </Heading>
                    <Text style={styles.italicText} size="sm">
                        {plant.Species}
                    </Text>
                    <Text style={styles.rightText} size="sm">
                        Watering in: {plant.Days_until_watering} Days
                    </Text>
                    <Text style={styles.rightText} size="sm">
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
        borderColor: '#0a5800',
        borderWidth: 1,
        borderRadius: 10,
    },
    text: {
        color: '#171717',
    },
    italicText: {
        color: '#171717',
        fontStyle: 'italic',
    },
    rightText: {
        color: '#171717',
        textAlign: 'right',
    },
    imagesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#CADFC7',
        overflow: 'hidden',
        height: 150,
    },
    imageContainer: {
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    profileImage: {
        height: 100,
        width: 100,
        borderRadius: 100,
    },
    rectangleImage: {
        resizeMode: 'contain',
        // height: 100,
        width: '66%',
        borderTopRightRadius: 8,
    },
});
