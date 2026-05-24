import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import * as Device from 'expo-device';

export default function Camera() {
    const [permission, requestPermission] = useCameraPermissions();
    const ref = useRef<CameraView>(null);
    const [showPicture, setShowPictures] = useState<boolean>(false);
    const [uriLeaf, setUriLeaf] = useState<string | null>(null);
    const [uriFlower, setUriFlower] = useState<string | null>(null);
    const [currentOS, setCurrentOS] = useState<string>('iOS');
    // const [image, setImage] = useState<string | null>(null);

    useEffect(() => {
        const deviceBrand = Device.osName;
        if (deviceBrand) {
            setCurrentOS(deviceBrand);
            console.log(deviceBrand);
        }
    }, []);

    const pickImageAlert = () => {
        if (!uriLeaf) {
            Alert.alert(
                'Bild mit Blättern auswählen',
                'Wähle ein Bild von der Pflanze aus, auf dem die Blätter zu sehen sind.',
                [
                    {
                        text: 'Alles klar!',
                        onPress: pickImage,
                        style: 'cancel',
                    },
                ],
            );
        } else {
            Alert.alert(
                'Bild mit der Blüte auswählen',
                'Wähle ein Bild von der Pflanze aus, auf dem die Büte zu sehen ist.',
                [
                    {
                        text: 'Alles klar!',
                        onPress: pickImage,
                        style: 'cancel',
                    },
                ],
            );
        }
    };

    const pickImage = async () => {
        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert(
                'Zugriff verweigert',
                'Wir benötigen Zugriff auf deine Galerie.',
            );
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled && !uriLeaf) {
            setUriLeaf(result.assets[0].uri);
            setShowPictures(true);
        } else if (!result.canceled && uriLeaf) {
            setUriFlower(result.assets[0].uri);
            setShowPictures(true);
        }
    };

    if (!permission) {
        return null;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Icons.camera.Lib
                    name={Icons.camera.name}
                    size={80}
                    color={colors.green.success300}
                />
                <Text style={styles.permissionText}>
                    Wir benötigen deine Erlaubnis, um die Kamera zu nutzen
                </Text>
                <Pressable
                    style={styles.permissionBtn}
                    onPress={requestPermission}
                >
                    <Text style={styles.permissionBtnText}>
                        ZUGRIFF ERLAUBEN
                    </Text>
                </Pressable>
            </View>
        );
    }

    const takePicture = async () => {
        const photo = await ref.current?.takePictureAsync();

        // first save the leaf picture
        if (!uriLeaf) {
            if (photo?.uri) setUriLeaf(photo.uri);
            setShowPictures(true);
        } else {
            // when leaf picture was taken, save the flower picture
            if (photo?.uri) setUriFlower(photo.uri);
            setShowPictures(true);
        }
    };

    const renderPicture = (uriLeaf: string, uriFlower?: string) => {
        // console.log(uriLeaf);
        // console.log(uriFlower);
        return (
            <View style={styles.containerPicture}>
                <View style={styles.containerTwoImages}>
                    <Image
                        source={uriLeaf}
                        contentFit="cover"
                        style={styles.imageContainer}
                    />

                    {/* render a second image when user took a picture of the flower */}
                    {uriFlower && (
                        <Image
                            source={uriFlower}
                            contentFit="cover"
                            style={styles.imageContainer}
                        />
                    )}
                </View>

                <View style={{ width: '90%', gap: 12 }}>
                    {/* reset the uri depending on which picture the user took --> leafs or flower */}
                    {!uriFlower ? (
                        // uriFlower is null so user retake a picture of the leafs
                        <>
                            <Pressable
                                style={[
                                    styles.optionRow,
                                    {
                                        backgroundColor:
                                            colors.green.lightGreen,
                                    },
                                ]}
                                onPress={() => {
                                    setUriLeaf(null);
                                    setShowPictures(false);
                                }}
                            >
                                <View
                                    style={[
                                        styles.miniIcon,
                                        {
                                            backgroundColor:
                                                colors.green.detailA,
                                        },
                                    ]}
                                >
                                    <Icons.camera.Lib
                                        name={Icons.camera.name}
                                        size={16}
                                        color={colors.green.success700}
                                    />
                                </View>
                                <Text style={styles.buttonTitle}>
                                    Blatt neu fotografieren
                                </Text>
                            </Pressable>

                            {/* When the user took a picture of the leaf he can now take a picture of the flower */}
                            <Pressable
                                style={[
                                    styles.optionRow,
                                    {
                                        backgroundColor: colors.blue.pastelBlue,
                                        marginTop: 12,
                                    },
                                ]}
                                onPress={() => setShowPictures(false)}
                            >
                                <View
                                    style={[
                                        styles.miniIcon,
                                        {
                                            backgroundColor:
                                                colors.blue.lightBlue,
                                        },
                                    ]}
                                >
                                    <Icons.flower.Lib
                                        name={Icons.flower.name}
                                        size={16}
                                        color={colors.blue.greyBlue}
                                    />
                                </View>
                                <Text style={styles.buttonTitle}>
                                    Blüte fotografieren
                                </Text>
                            </Pressable>
                        </>
                    ) : (
                        // the user took a picture of the flower --> now he can retake the flower-picture or start from the beginning
                        <>
                            <Pressable
                                style={[
                                    styles.optionRow,
                                    { backgroundColor: colors.blue.pastelBlue },
                                ]}
                                onPress={() => {
                                    setUriFlower(null);
                                    setShowPictures(false);
                                }}
                            >
                                <View
                                    style={[
                                        styles.miniIcon,
                                        {
                                            backgroundColor:
                                                colors.blue.lightBlue,
                                        },
                                    ]}
                                >
                                    <Icons.camera.Lib
                                        name={Icons.camera.name}
                                        size={16}
                                        color={colors.blue.greyBlue}
                                    />
                                </View>
                                <Text style={styles.buttonTitle}>
                                    Blüte neu aufnehmen
                                </Text>
                            </Pressable>

                            <Pressable
                                style={[
                                    styles.optionRow,
                                    {
                                        backgroundColor: colors.text.gray,
                                        marginTop: 12,
                                    },
                                ]}
                                onPress={() => {
                                    setUriLeaf(null);
                                    setUriFlower(null);
                                    setShowPictures(false);
                                }}
                            >
                                <View
                                    style={[
                                        styles.miniIcon,
                                        {
                                            backgroundColor:
                                                colors.background.white,
                                        },
                                    ]}
                                >
                                    <Icons.magnifyScan.Lib
                                        name="refresh"
                                        size={16}
                                        color={colors.text.main}
                                    />
                                </View>
                                <Text style={styles.buttonTitle}>
                                    Alles zurücksetzen
                                </Text>
                            </Pressable>
                        </>
                    )}
                </View>

                {/* When the user took a picture of the leaf he can now take a picture of the flower */}

                {/* navigate to the addPlant-Page */}

                <View style={styles.footer}>
                    <Link
                        href={{
                            pathname: '../../camera/addPlant',
                            params: { uriLeaf: uriLeaf, uriFlower: uriFlower },
                        }}
                        push
                        asChild
                    >
                        <Pressable
                            style={StyleSheet.flatten([
                                styles.optionRow,
                                {
                                    backgroundColor: colors.error.error50,
                                },
                            ])}
                        >
                            <View
                                style={[
                                    styles.miniIcon,
                                    { backgroundColor: colors.error.error100 },
                                ]}
                            >
                                <Icons.fullFlower.Lib
                                    name="flower"
                                    size={20}
                                    color={colors.error.red}
                                />
                            </View>
                            <Text
                                style={[
                                    styles.buttonTitle,
                                    { color: colors.text.main },
                                ]}
                            >
                                {!uriFlower
                                    ? 'Ohne Blüte fortfahren'
                                    : 'Weiter zu den Details '}
                            </Text>
                        </Pressable>
                    </Link>
                </View>
            </View>
        );
    };

    const renderCamera = () => {
        return (
            <View style={styles.cameraContainer}>
                {/* Viewfinder */}
                <CameraView
                    style={styles.camera}
                    ref={ref}
                    mode={'picture'}
                    facing={'back'}
                    mute={false}
                    responsiveOrientationWhenOrientationLocked
                />
                <View style={styles.instructionOverlay}>
                    {!uriLeaf ? (
                        <View
                            style={[styles.instructionBadge, styles.badgeLeaf]}
                        >
                            <Icons.camera.Lib
                                name={Icons.camera.name}
                                size={20}
                                color={colors.background.white}
                            />
                            <Text style={styles.instructionText}>
                                Blätter fotografieren
                            </Text>
                        </View>
                    ) : (
                        <View
                            style={[
                                styles.instructionBadge,
                                styles.badgeFlower,
                            ]}
                        >
                            <Icons.flower.Lib
                                name={Icons.flower.name}
                                size={20}
                                color={colors.background.white}
                            />
                            <Text style={styles.instructionText}>
                                Blüte fotografieren
                            </Text>
                        </View>
                    )}
                </View>

                <View
                    style={
                        currentOS === 'iOS'
                            ? styles.galleryShutterContainerIOS
                            : styles.galleryShutterContainerAndroid
                    }
                >
                    {/* ShutterButton */}
                    <View style={styles.shutterContainer}>
                        <Pressable onPress={takePicture}>
                            {({ pressed }) => (
                                <View
                                    style={[
                                        styles.shutterBtn,
                                        {
                                            opacity: pressed ? 0.5 : 1,
                                            borderColor:
                                                colors.background.white,
                                        },
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.shutterBtnInner,
                                            {
                                                alignItems: 'center',
                                            },
                                        ]}
                                    >
                                        <Icons.camera.Lib
                                            name={Icons.camera.name}
                                            size={35}
                                            color={colors.background.white}
                                        />
                                    </View>
                                </View>
                            )}
                        </Pressable>
                    </View>

                    {/* Galerie Box */}
                    <View style={styles.galleryContainer}>
                        <Pressable onPress={pickImageAlert}>
                            <View style={styles.galleryIconSquare}>
                                <Icons.image.Lib
                                    name={Icons.image.name}
                                    size={30}
                                    color={colors.text.secondary}
                                />
                            </View>
                        </Pressable>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Render Pictures only if showPictures = true and the user already took a picture of the leaf */}
            {showPicture && uriLeaf
                ? renderPicture(uriLeaf, uriFlower!)
                : renderCamera()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    containerPicture: {
        flex: 1,
        backgroundColor: colors.background.white,
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cameraContainer: StyleSheet.absoluteFillObject,
    camera: StyleSheet.absoluteFillObject,
    shutterContainer: {
        left: 0,
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
    },
    imageContainer: {
        width: 160,
        height: 200,
        borderRadius: 20,
        backgroundColor: colors.background.background,
        marginTop: 20,
    },

    galleryContainer: {
        alignItems: 'flex-end',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingHorizontal: 30,
    },
    galleryIconSquare: {
        width: 55,
        height: 55,
        borderRadius: 15,
        backgroundColor: colors.green.lightGreen,
        justifyContent: 'center',
        alignItems: 'center',
    },

    galleryShutterContainerAndroid: {
        position: 'absolute',
        bottom: 20,
        width: '100%',
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 30,
    },
    galleryShutterContainerIOS: {
        position: 'absolute',
        bottom: 100,
        width: '100%',
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 30,
    },

    shutterBtn: {
        backgroundColor: colors.green.success700,
        borderWidth: 4,
        borderColor: 'white',
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterBtnInner: {
        width: 35,
        height: 35,
        borderRadius: 35,
    },

    containerTwoImages: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    footer: {
        width: '90%',
        alignSelf: 'center',
        paddingBottom: 40,
        marginTop: 20,
    },

    permissionText: {
        textAlign: 'center',
        fontSize: 16,
        color: colors.text.secondary,
        marginVertical: 20,
        paddingHorizontal: 40,
    },
    permissionBtn: {
        backgroundColor: colors.green.success300,
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 12,
    },
    permissionBtnText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },

    instructionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 25,
        gap: 8,
        elevation: 4,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },

    badgeLeaf: { backgroundColor: 'rgba(102, 181, 132, 0.5)' },
    badgeFlower: { backgroundColor: 'rgba(254, 202, 202, 0.5)' },
    instructionText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },

    instructionOverlay: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        alignItems: 'center',
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderRadius: 18,
        width: 300,
        alignSelf: 'center',
    },
    miniIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    buttonTitle: { fontSize: 15, fontWeight: '600', color: colors.text.main },
});
