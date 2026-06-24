import { Plant } from '../../database/types/Plants';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import {
    ColorMatrix,
    hueRotate,
} from 'react-native-color-matrix-image-filters';

interface TamagotchiProps {
    plant: Plant;
}

export function Tamagotchi({ plant }: TamagotchiProps) {
    const savedHue = plant.tamagotchi?.hueAngle || 0;
    return (
        <View style={styles.previewContainer}>
            <View style={{ width: 300, height: 200, position: 'relative' }}>
                {/* Vase */}
                <Image
                    source={{
                        uri: plant.tamagotchi.vaseUrl,
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                    }}
                    contentFit="contain"
                />

                <ColorMatrix
                    matrix={hueRotate(savedHue)}
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                    }}
                >
                    {/* Köper*/}
                    <Image
                        source={{
                            uri: plant.tamagotchi.bodyUrl,
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                        }}
                        contentFit="contain"
                    />
                </ColorMatrix>

                {/* Augen*/}
                <Image
                    source={{
                        uri: plant.tamagotchi.eyesUrl,
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                    }}
                    contentFit="contain"
                />

                {/* Mund*/}
                <Image
                    source={{
                        uri: plant.tamagotchi.mouthUrl,
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                    }}
                    contentFit="contain"
                />

                {plant.tamagotchi.hatUrl ? (
                    <Image
                        source={{
                            uri: plant.tamagotchi.hatUrl,
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                        }}
                        contentFit="contain"
                    />
                ) : null}

                {plant.tamagotchi.glassesUrl ? (
                    <Image
                        source={{
                            uri: plant.tamagotchi.glassesUrl,
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                        }}
                        contentFit="contain"
                    />
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    previewContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
