import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Link } from 'expo-router';
import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';


export default function DiagnosisCameraScreen() {

    const [permission, requestPermission] = useCameraPermissions();
    const ref = useRef<CameraView>(null);
    const [showPicture, setShowPictures] = useState<boolean>(false);
    const [uriLeaf, setUriLeaf] = useState<string | null>(null);
    const insets = useSafeAreaInsets();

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
            quality: 0.7,
        });

        if (!result.canceled && !uriLeaf) {
            setUriLeaf(result.assets[0].uri);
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
        if (photo?.uri) setUriLeaf(photo.uri);
        setShowPictures(true);

    };

    const renderPicture = (uriLeaf: string) => {
        // console.log(uriLeaf);
        // console.log(uriFlower);
        return (
            <View style={styles.containerPicture}>
                <View style={styles.topSectionWrapper}>
                    <View style={styles.previewSection}>
                        <View style={styles.imageCardShadow}>
                            <View style={styles.containerTwoImages}>
                                <Image
                                    source={uriLeaf}
                                    contentFit="cover"
                                    style={styles.imageContainer}
                                />
                            </View>
                        </View>

                    </View>

                    <View style={[styles.buttonGroupContainer, { marginBottom: insets.bottom + 10 }]}>
                        <Link
                            href={{
                                pathname: '/camera/diagnosisScreen',
                                params: { uriLeaf: uriLeaf},
                            }}
                            push
                            asChild
                        >
                            <Pressable
                                style={StyleSheet.flatten([
                                    styles.optionRow,
                                    styles.primaryButton,
                                ])}
                            >
                                <Text style={[styles.buttonTitle, styles.primaryButtonText]}>
                                    {'Weiter zur Diagnose'}
                                </Text>
                                <Icons.arrowRight.Lib
                                    name="arrow-right"
                                    size={22}
                                    color={colors.background.white}
                                    style={styles.rightIcon}
                                />
                            </Pressable>
                        </Link>
                    </View>
                </View>

                <View style={[styles.gifWrapper, { marginBottom: insets.bottom + 5 }]}>
                    <Image
                        source={require('../../../assets/images/ani/cherry.gif')}
                        style={styles.gifStyle}
                        contentFit="contain"
                    />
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
                                size={22}
                                color={colors.background.white}
                            />
                            <Text style={styles.instructionText}>
                                Pflanze fotografieren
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
                    style={[
                        styles.galleryShutterContainer,
                        { bottom: insets.bottom > 0 ? insets.bottom + 66 : 20 },
                    ]}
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
                        <Pressable onPress={pickImage}>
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
                ? renderPicture(uriLeaf)
                : renderCamera()}
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    topSectionWrapper: {
        width: '100%',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    containerPicture: {
        flex: 1,
        backgroundColor: colors.background.white,
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
    },
    cameraContainer: StyleSheet.absoluteFillObject,
    camera: StyleSheet.absoluteFillObject,

    previewSection: {
        alignItems: 'center',
        marginTop: 20,

    },
    imageCardShadow: {
        backgroundColor: colors.background.white,
        borderRadius: 24,
        padding: 8,
        elevation: 8,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    shutterContainer: {
        left: 0,
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
    },

    containerTwoImages: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    imageContainer: {
        width: 140,
        height: 180,
        borderRadius: 20,
        backgroundColor: colors.background.background,
    },

    previewContextText: {
        marginTop: 10,
        marginBottom: 10,
        fontSize: 14,
        fontWeight: '500',
        color: colors.text.secondary,
        letterSpacing: 0.3,
    },
    buttonGroupContainer: {
        width: '100%',
        gap: 10,
        paddingHorizontal: 24,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 16,
        width: '100%',
        maxWidth: 340,
        alignSelf: 'center',
    },


    primaryButton: {
        backgroundColor: colors.green.success300,
        shadowColor: colors.green.success300,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
    },
    primaryButtonText: {
        color: colors.background.white,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: colors.green.detailA,
    },
    buttonTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text.main,
        flex: 1,
    },
    rightIcon: {
        marginLeft: 8,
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
    galleryShutterContainer: {
        position: 'absolute',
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

    gifStyle: {
        width: 230,
        height: 230,
    },
    gifWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: 140,
        marginTop: 5,
    },

});
