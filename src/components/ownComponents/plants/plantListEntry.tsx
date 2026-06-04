import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';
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
    const isOverdue = plant.Days_until_watering <= 0;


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
                        <Image
                            source={require('../../../../assets/images/userImages/plants/testImage1.png')}
                            alt={plant.Name}
                            style={[styles.plantImage, isDead && { opacity: 0.6 }]}
                        />
                        <View style={styles.tamagotchiContainer}>
                        <Image
                            source={
                                isDead
                                    ? require('../../../../assets/images/userImages/tamagotchi/totTamagotchi1.png')
                                    : require('../../../../assets/images/userImages/tamagotchi/testTamagotchi1.png')
                            }
                            alt="Tamagotchi"
                            style={
                                styles.tamagotchiImage}
                        >
                        </Image>

                        {isOverdue && !isDead && (
                            <View style={styles.warningIconBadge}>
                                <Text style={{ fontSize: 12 }}>
                                    <Icons.warning.Lib
                                        name={Icons.warning.name}
                                        size={18}
                                        color={colors.green.success300}
                                    />
                                </Text>
                            </View>
                        )}

                    </View>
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
        borderColor: colors.text.gray
    },
    imagesSection: {
        alignItems: 'center',
        backgroundColor: colors.green.lightGreen,
        padding: 16,
        height: 140,
        justifyContent: 'center',
        position: 'relative',
    },
    
    graveyardImageSection: {
        backgroundColor: colors.background.white,
    },

    plantImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: colors.background.white,
    },
    tamagotchiContainer: {
        position: 'absolute',
        bottom: 10,
        right: 15,
        padding: 4,
    },
    tamagotchiImage: {
        width: 50,
        height: 50,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: colors.background.white,
    },
    warningIconBadge: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        backgroundColor: colors.background.white,
        borderRadius: 12,
        padding: 4,
    },
    contentSection: {
        flexDirection: 'row',
        padding: 16,
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    infoColumn: {
        flex: 1,
        paddingRight: 8,
    },
    plantName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1A1A1A',
        marginBottom: 2,
    },
    scientificName: {
        fontSize: 13,
        fontStyle: 'italic',
        color: colors.text.secondary,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    metaText: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    actionColumn: {
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '100%',
        minHeight: 75,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    badgeOverdue: {
        backgroundColor: '#FADBD8',
    },
    badgeOk: {
        backgroundColor: '#E8F8F5',
    },
    badgeDead: {
        backgroundColor: '#E5E7E9',
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    actionButton: {
        backgroundColor: '#AEE2FF',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        width: 110,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#004A7C',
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

    graveyardText: {
        color: '#6e6e6e',
    },
});
