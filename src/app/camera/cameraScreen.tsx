import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { Button, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Camera() {
    const [permission, requestPermission] = useCameraPermissions();
    const ref = useRef<CameraView>(null);
    const [showPicture, setShowPictures] = useState<boolean>(false);
    const [uriLeaf, setUriLeaf] = useState<string | null>(null);
    const [uriFlower, setUriFlower] = useState<string | null>(null);

    if (!permission) {
        return null;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={{ textAlign: 'center' }}>
                    We need your permission to use the camera
                </Text>
                <Button onPress={requestPermission} title="Grant permission" />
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
        console.log(uriLeaf);
        console.log(uriFlower);
        return (
            <View style={styles.containerPicture}>
                <View style={styles.containerTwoImages}>
                    <Image
                        source={uriLeaf}
                        contentFit="contain"
                        style={{ width: 250, aspectRatio: 1 }}
                    />

                    {/* render a second image when user took a picture of the flower */}
                    {uriFlower && (
                        <Image
                            source={uriFlower}
                            contentFit="contain"
                            style={{ width: 250, aspectRatio: 1 }}
                        />
                    )}
                </View>

                {/* reset the uri depending on which picture the user took --> leafs or flower */}
                {!uriFlower ? (
                    // uriFlower is null so user retake a picture of the leafs
                    <View style={styles.containerTwoButtons}>
                        <Button
                            onPress={() => {
                                setUriLeaf(null);
                                setShowPictures(false);
                            }}
                            title="Take another picture of the leafs"
                            color={'#d84e4e'}
                        />
                        {/* When the user took a picture of the leaf he can now take a picture of the flower */}
                        <Button
                            onPress={() => setShowPictures(false)}
                            title="Take a picture of the flower"
                        />
                    </View>
                ) : (
                    // the user took a picture of the flower --> now he can retake the flower-picture or start from the beginning
                    <View style={styles.containerTwoButtons}>
                        <Button
                            onPress={() => {
                                setUriFlower(null);
                                setShowPictures(false);
                            }}
                            title="Take another picture of the flower"
                        />
                        <Button
                            onPress={() => {
                                setUriLeaf(null);
                                setUriFlower(null);
                                setShowPictures(false);
                            }}
                            title="Start over"
                            color={'#b80000'}
                        />
                    </View>
                )}

                {/* When the user took a picture of the leaf he can now take a picture of the flower */}

                {/* navigate to the addPlant-Page */}
                <Link
                    href={{
                        pathname: '../../camera/addPlant',
                        params: { uriLeaf: uriLeaf, uriFlower: uriFlower },
                    }}
                    push
                    asChild
                >
                    {!uriFlower ? (
                        // when the user did not take a picture of the flower he can skip this step --> uriFlower is 'null'
                        <Pressable>
                            <Text style={styles.proceedButton}>
                                Skip the flower Picture
                            </Text>
                        </Pressable>
                    ) : (
                        // when the user took both pictures he is done --> uriLeaf and uriFlower are not null
                        <Pressable>
                            <Text style={styles.proceedButton}>Continue ➜</Text>
                        </Pressable>
                    )}
                </Link>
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

                {/* Determine which Text should be displayed at the top */}
                {!uriLeaf ? (
                    <View style={styles.cameraInfoContainer}>
                        <Text style={styles.cameraInfoTextLeaf}>
                            Take a picture of the leafs
                        </Text>
                    </View>
                ) : (
                    <View style={styles.cameraInfoContainer}>
                        <Text style={styles.cameraInfoTextFlower}>
                            Take a picture of the the flower if you can
                        </Text>
                    </View>
                )}

                {/* ShutterButton */}
                <View style={styles.shutterContainer}>
                    <Pressable onPress={takePicture}>
                        {({ pressed }) => (
                            <View
                                style={[
                                    styles.shutterBtn,
                                    {
                                        opacity: pressed ? 0.5 : 1,
                                    },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.shutterBtnInner,
                                        {
                                            backgroundColor: 'white',
                                        },
                                    ]}
                                />
                            </View>
                        )}
                    </Pressable>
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
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    containerPicture: {
        flex: 1,
        backgroundColor: '#fff',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cameraContainer: StyleSheet.absoluteFillObject,
    camera: StyleSheet.absoluteFillObject,
    shutterContainer: {
        position: 'absolute',
        bottom: 44,
        left: 0,
        width: '100%',
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
    },
    shutterBtn: {
        backgroundColor: 'transparent',
        borderWidth: 5,
        borderColor: 'white',
        width: 85,
        height: 85,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterBtnInner: {
        width: 70,
        height: 70,
        borderRadius: 50,
    },
    containerTwoButtons: {
        height: 150,
        width: '80%',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    containerTwoImages: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    proceedButton: {
        backgroundColor: '#66a342',
        textAlign: 'center',
        paddingVertical: 15,
        borderRadius: 10,
        width: 200,
    },
    cameraInfoContainer: {
        position: 'absolute',
        top: 30,
        left: 0,
        width: '100%',
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    cameraInfoTextLeaf: {
        backgroundColor: 'transparent',
        borderWidth: 3,
        borderColor: '#10c500',
        color: '#10c500',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cameraInfoTextFlower: {
        backgroundColor: 'transparent',
        borderWidth: 3,
        borderColor: '#a200e2',
        color: '#a200e2',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
