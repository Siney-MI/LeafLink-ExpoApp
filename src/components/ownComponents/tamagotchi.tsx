import { Plant } from "@/database/types/Plants";
import { Image } from 'expo-image';
import { StyleSheet, View } from "react-native";

interface TamagotchiProps {
    plant: Plant;
}

export function Tamagotchi({ plant }: TamagotchiProps) {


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
})