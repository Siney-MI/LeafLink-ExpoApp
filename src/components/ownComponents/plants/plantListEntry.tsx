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
    const isDead = plant.Alive === false;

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
                    style={(styles.card, isDead && styles.graveyardCard)}
                >
                    <View
                        style={[
                            styles.imagesContainer,
                            isDead && styles.graveyardImagesContainer,
                        ]}
                    >
                        <Image
                            source={
                                isDead
                                    ? require('../../../../assets/images/userImages/tamagotchi/totTamagotchi1.png')
                                    : require('../../../../assets/images/userImages/tamagotchi/testTamagotchi1.png')
                            }
                            alt="Your Plant"
                            style={[
                                styles.profileImage,
                                isDead && { opacity: 0.8 },
                            ]}
                        ></Image>

                        <Image
                            source={
                                isDead
                                    ? require('../../../../assets/images/userImages/plants/graveyard.jpg')
                                    : require('../../../../assets/images/userImages/plants/testImage1.png')
                            }
                            alt="Your Plant"
                            style={[
                                styles.rectangleImage,
                                isDead && { opacity: 0.5 },
                            ]}
                        ></Image>
                    </View>

                    <Heading size="md" className="mb-1">
                        {plant.Name}
                    </Heading>
                    <Text style={styles.italicText} size="sm">
                        {plant.Species}
                    </Text>
                    <Text
                        style={[
                            styles.rightText,
                            isDead && styles.graveyardText,
                        ]}
                        size="sm"
                    >
                        {isDead
                            ? 'Rest in Peace'
                            : `Watering in: ${plant.Days_until_watering} Days`}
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

    graveyardCard: {
        backgroundColor: '#F5F5F5',
        borderColor: '#6e6e6e',
    },
    graveyardImagesContainer: {
        backgroundColor: '#D3D3D3',
    },
    graveyardText: {
        color: '#6e6e6e',
    },
});
