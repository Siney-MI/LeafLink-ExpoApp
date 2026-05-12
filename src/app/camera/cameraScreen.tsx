import {
    CameraView,
    useCameraPermissions
} from "expo-camera";
import { Image } from "expo-image";
import { Link } from 'expo-router';
import { useRef, useState } from "react";
import { Button, Pressable, StyleSheet, Text, View } from "react-native";

export default function Camera() {
    const [permission, requestPermission] = useCameraPermissions();
    const ref = useRef<CameraView>(null);
    const [showPicture, setShowPictures] = useState<boolean>(false)
    const [uriLeaf, setUriLeaf] = useState<string | null>(null);
    const [uriFlower, setUriFlower] = useState<string | null>(null);

    if (!permission) {
        return null;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={{ textAlign: "center" }}>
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
        } else { // when leaf picture was taken, save the flower picture
            if (photo?.uri) setUriFlower(photo.uri);
            setShowPictures(true);
        }
    };

    const renderPicture = (uriLeaf: string, uriFlower?: string) => {
        console.log(uriLeaf)
        console.log(uriFlower)
        return (
            <View>
                <Image
                    source={uriLeaf}
                    contentFit="contain"
                    style={{ width: 300, aspectRatio: 1 }}
                />
                {uriFlower && // render second image when user took a picture of the flower
                    <Image
                        source={uriFlower}
                        contentFit="contain"
                        style={{ width: 300, aspectRatio: 1 }}
                    />
                }
                {!uriFlower // reset the uri depending on which picture the user took --> leafs or flower
                    ? <Button onPress={() => { setUriLeaf(null); setShowPictures(false) }} title="Take another picture of the leafs" />
                    :
                    <>
                        <Button onPress={() => { setUriFlower(null); setShowPictures(false) }} title="Take another picture of the flower" />
                        <Button onPress={() => { setUriLeaf(null); setUriFlower(null); setShowPictures(false) }} title="Start over" />
                    </>

                }
                {!uriFlower &&
                    <Button onPress={() => setShowPictures(false)} title="Take a picture of the flower" />

                }

                <Link
                    href={{
                        pathname: '../../camera/addPlant',
                        params: { uri: uriLeaf },
                    }}
                    push
                    asChild
                >
                    {!uriFlower ?

                        <Pressable>
                            <Text style={styles.proceedButton}>Skip the flower Picture</Text>
                        </Pressable>
                        :
                        <Pressable>
                            <Text style={styles.proceedButton}>Continue</Text>
                        </Pressable>
                    }
                </Link>
            </View>
        );
    };

    const renderCamera = () => {
        return (
            <View style={styles.cameraContainer}>
                <CameraView
                    style={styles.camera}
                    ref={ref}
                    mode={'picture'}
                    facing={"back"}
                    mute={false}
                    responsiveOrientationWhenOrientationLocked
                />
                {!uriLeaf
                    ?
                    <View style={styles.cameraInfoContainer}>
                        <Text style={styles.cameraInfoText}>Take a picture of the leafs</Text>
                    </View>
                    :
                    <View style={styles.cameraInfoContainer}>
                        <Text style={styles.cameraInfoText}>Take a picture of the the flower if you can</Text>
                    </View>
                }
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
                                            backgroundColor: "white",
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
            {showPicture && uriLeaf ? renderPicture(uriLeaf, uriFlower!) : renderCamera()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },
    cameraContainer: StyleSheet.absoluteFillObject,
    camera: StyleSheet.absoluteFillObject,
    shutterContainer: {
        position: "absolute",
        bottom: 44,
        left: 0,
        width: "100%",
        alignItems: "center",
        flexDirection: "column",
        justifyContent: "space-between",
        paddingHorizontal: 30,
    },
    shutterBtn: {
        backgroundColor: "transparent",
        borderWidth: 5,
        borderColor: "white",
        width: 85,
        height: 85,
        borderRadius: 45,
        alignItems: "center",
        justifyContent: "center",
    },
    shutterBtnInner: {
        width: 70,
        height: 70,
        borderRadius: 50,
    },
    proceedButton: {
        backgroundColor: '#66a342',
        marginTop: 10,
        height: 40
    },
    cameraInfoContainer: {
        position: "absolute",
        top: 30,
        left: 0,
        width: "100%",
        alignItems: "center",
        flexDirection: "column",
        justifyContent: "space-between",
    },
    cameraInfoText: {
        backgroundColor: "transparent",
        borderWidth: 3,
        borderColor: "white",
        color: "#ffffff",
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 45,
        alignItems: "center",
        justifyContent: "center",
    }
});