import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';
import { Plant } from '../../../database/types/Plants';
import {
    calculateLastFertilised,
    calculateLastWatered,
} from '../../../utils/calculatePlantInfos';
import { Card } from '../../ui/card';
import { Heading } from '../../ui/heading';
import { Text } from '../../ui/text';
import { Tamagotchi } from '../tamagotchi';

interface PlantListEntryProp {
    plant: Plant;
    onPress?: () => void;
}

export default function PlantListEntry({ plant, onPress }: PlantListEntryProp) {
    const isDead = plant.Alive === false;

    const daysSinceWatering = calculateLastWatered(plant);
    const remainingWateringDays = plant.Days_until_watering - daysSinceWatering;

    const isThirsty = calculateLastWatered(plant) > plant.Days_until_watering;
    const isHungry =
        calculateLastFertilised(plant) > plant.Days_until_fertilising;

    const getTamagotchiHealth = (health: number) => {
        if (health === 0) {
            return require('../../../../assets/images/ani/FlockeTot.gif');
        }
        if (health <= 2) {
            return require('../../../../assets/images/ani/FlockeBad.gif');
        }
        if (health <= 5) {
            return require('../../../../assets/images/ani/FlockeSad.gif');
        }
        if (health <= 7) {
            return require('../../../../assets/images/ani/FlockeMeh.gif');
        }
        return require('../../../../assets/images/ani/Flocke.gif');
    };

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
                    style={[styles.card, isDead && styles.graveyardCard]}
                >
                    <View
                        style={[
                            styles.imagesSection,
                            isDead && styles.graveyardImageSection,
                        ]}
                    >
                        <View style={styles.centerAnchor}>
                            <View style={styles.tamagotchiContainer}>
                                <View style={styles.tamagotchiBackground} />

                                <Tamagotchi plant={plant} />
                            </View>

                            <Image
                                source={plant.cloudinaryLeafURL}
                                alt={plant.Name}
                                style={[
                                    styles.plantImage,
                                    isDead && { opacity: 0.6 },
                                ]}
                            />

                            {/* <View style={styles.tamagotchiWrapper}>
                                <Image
                                    source={getTamagotchiHealth(plant.Health)}
                                    alt="Leafling"
                                    style={styles.tamagotchiImage}
                                    contentFit="contain"
                                ></Image>
                            </View> */}
                        </View>

                        {isHungry && !isDead && (
                            <View style={styles.warningIconHungry}>
                                <Icons.warning.Lib
                                    name={Icons.warning.name}
                                    size={18}
                                    color={colors.error.red}
                                />
                            </View>
                        )}

                        {isThirsty && !isDead && (
                            <View style={styles.warningIconThirsty}>
                                <Icons.waterAlert.Lib
                                    name={Icons.waterAlert.name}
                                    size={20}
                                    color={colors.blue.blue}
                                />
                            </View>
                        )}
                    </View>

                    <View style={styles.infoContainer}>
                        <View>
                            <Heading size="md" className="mb-1">
                                {plant.nickName}
                            </Heading>
                            <Text style={styles.italicText} size="sm">
                                {plant.Name}
                            </Text>
                        </View>
                        <View>
                            <Text
                                style={[
                                    styles.rightText,
                                    isDead && styles.graveyardText,
                                ]}
                                size="sm"
                            >
                                {isDead
                                    ? 'Rest in Peace'
                                    : remainingWateringDays > 0
                                    ? `In ${remainingWateringDays} Tagen gießen`
                                    : remainingWateringDays === 0
                                    ? 'Heute gießen'
                                    : `Seit ${Math.abs(remainingWateringDays)} Tagen überfällig`
                                    }
                            </Text>
                            <Text style={styles.rightText} size="sm">
                                {plant.Health}/10 Hp
                            </Text>
                        </View>
                    </View>
                </Card>
            </Pressable>
        </Link>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.background.white,
        borderColor: colors.green.detailA,
        borderWidth: 1,
        borderRadius: 24,
        marginHorizontal: 16,
        marginVertical: 8,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    graveyardCard: {
        backgroundColor: colors.background.white,
        borderColor: colors.text.gray,
    },
    imagesSection: {
        alignItems: 'center',
        backgroundColor: colors.green.lightGreen,
        justifyContent: 'center',
        borderRadius: 16,
    },

    graveyardImageSection: {
        backgroundColor: colors.background.white,
    },

    centerAnchor: {
        justifyContent: 'center',
        alignItems: 'flex-start',
        height: 150,
        width: '100%',
    },

    plantImage: {
        width: '100%',
        height: 150,
        borderRadius: 18,
        backgroundColor: colors.background.background,
    },

    // tamagotchiWrapper: {
    //     position: 'absolute',
    //     left: -50,
    //     top: -30,
    //     width: 150,
    //     height: 150,
    //     zIndex: 10,
    //     justifyContent: 'center',
    //     alignItems: 'center',
    // },

    tamagotchiContainer: {
        position: 'absolute',
        left: -25,
        top: -30,
        width: 150,
        height: 150,
        zIndex: 10,
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ scale: 0.4 }],
    },

    tamagotchiBackground: {
        position: 'absolute',
        left: -40,
        top: -20,
        width: 220,
        height: 220,
        borderRadius: 150,
        backgroundColor: '#ffffff',
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        marginTop: -10,
        borderWidth: 8,
        borderColor: colors.green.success300,
    },

    tamagotchiImage: {
        width: 150,
        height: 150,
    },
    warningIconHungry: {
        position: 'absolute',
        bottom: 16,
        left: 50,
        backgroundColor: colors.orange.orange100,
        borderRadius: 15,
        padding: 4,
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.5,
    },
    warningIconThirsty: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        backgroundColor: colors.blue.pastelBlue,
        borderRadius: 15,
        padding: 4,
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.5,
    },

    // Text Section
    infoContainer: {
        paddingInline: 5,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 10,
    },

    italicText: {
        color: colors.text.secondary,
        fontStyle: 'italic',
    },
    rightText: {
        color: colors.text.secondary,
        textAlign: 'right',
    },

    graveyardText: {
        color: '#6e6e6e',
    },
});
