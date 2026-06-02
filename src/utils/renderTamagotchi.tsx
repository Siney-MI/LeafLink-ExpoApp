import { Image } from 'expo-image';
import { View } from 'react-native';

export default function renderTamagotchi(
    vaseUrl: string,
    bodyUrl: string,
    eyesUrl: string,
    mouthUrl: string,
    hatUrl: string | null,
    glassesUrl: string | null,
) {
    const Vase = () => (
        <Image
            source={{
                uri: vaseUrl,
            }}
            style={{ width: '100%', height: '100%' }}
            contentFit="contain"
        />
    );

    const Plant = () => (
        <Image
            source={{
                uri: bodyUrl,
            }}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            contentFit="contain"
        />
    );

    const Eyes = () => (
        <Image
            source={{
                uri: eyesUrl,
            }}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            contentFit="contain"
        />
    );

    const Mouth = () => (
        <Image
            source={{
                uri: mouthUrl,
            }}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            contentFit="contain"
        />
    );

    const Hat = () =>
        hatUrl ? (
            <Image
                source={{
                    uri: hatUrl,
                }}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
                contentFit="contain"
            />
        ) : null;

    const Glasses = () =>
        glassesUrl ? (
            <Image
                source={{
                    uri: glassesUrl,
                }}
                style={{ width: '100%', height: '100%', position: 'absolute' }}
                contentFit="contain"
            />
        ) : null;

    return (
        <View>
            <Vase />
            <Plant />
            <Eyes />
            <Mouth />
            <Hat />
            <Glasses />
        </View>
    );
}
