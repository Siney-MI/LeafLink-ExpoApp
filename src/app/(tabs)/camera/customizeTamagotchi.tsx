import {
    addDoc,
    collection,
    doc,
    getFirestore,
    serverTimestamp,
    updateDoc
} from '@react-native-firebase/firestore';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APILoadingIndicator } from '../../../components/ownComponents/camera/apiLoadingIndicator';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';
import { uploadMultipleImages } from '../../../utils/cloudinary';

import Slider from '@react-native-community/slider';
import {
    ColorMatrix,
    concatColorMatrices,
    contrast,
    hueRotate,
    saturate,
} from 'react-native-color-matrix-image-filters';

export default function CustomizeTamagotchi() {
    const params = useLocalSearchParams<{
        uriLeaf: string;
        uriFlower?: string;
        name: string;
        description: string;
        species: string;
        roomPosition: string;
        householdId: string;
        waterDays: string;
        fertDays: string;
        repotDays: string;
        lightReq: string;
        plantId?: string;
    }>();

    const insets = useSafeAreaInsets();

    const db = getFirestore();

    const [activeTab, setActiveTab] = useState('Körper');
    //const [potShape, setPotShape] = useState('Klassisch');

    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');

    const vase1Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584637/Vase1_pjszrw.png';
    const vase2Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565359/Vase2_jzcuur.png';
    const vase3Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584647/Vase3_pkxz11.png';

    const bonsaiUri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565554/bonsai_ehnve4.png';
    const monsterraUri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584598/monsterra_jaca2h.png';
    const grassUri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586392/grass_senksm.png';
    const kaktusUri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586391/kaktus_uehe00.png';

    const eyes1Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565789/eyes1_egyf1a.png';
    const eyes2Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584687/eyes2_wqf55z.png';
    const eyes3Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584688/eyes3_f2ceki.png';

    const mouth1Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565762/mouth1_l43lzb.png';
    const mouth2Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584419/mouth2_jltgen.png';

    const hat1Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586357/hut1_lshtfg.png';

    const glasses1Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586357/brille1_zfmaau.png';
    const glasses2Uri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586357/brille2_k04ztb.png';
    const kartoffelUri =
        'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584617/Kartoffel_wkdui9.png';

    const [hueAngle, setHueAngle] = useState<number>(0);
    const [saturation, setSaturation] = useState<number>(1);
    const [currentContrast, setContrast] = useState<number>(1);

    const universalMatrice = concatColorMatrices(
        hueRotate(hueAngle),
        saturate(saturation),
        contrast(currentContrast),
    );

    const vaseUrls = [
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584637/Vase1_pjszrw.png'
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565359/Vase2_jzcuur.png'
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584647/Vase3_pkxz11.png'
        },

    ];

    const Vase1 = () => (
        <Image
            source={{
                uri: vase1Uri,
            }}
            style={{ width: '100%', height: '100%' }}
            contentFit="contain"
        />
    );

    const Vase2 = () => (
        <Image
            source={{
                uri: vase2Uri,
            }}
            style={{ width: '100%', height: '100%' }}
            contentFit="contain"
        />
    );

    const Vase3 = () => (
        <Image
            source={{
                uri: vase3Uri,
            }}
            style={{ width: '100%', height: '100%' }}
            contentFit="contain"
        />
    );



    /////////// plants //////////////////

    const plantUrls = [
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565554/bonsai_ehnve4.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584598/monsterra_jaca2h.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586392/grass_senksm.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779586391/kaktus_uehe00.png',
        },
    ];

    const bonsai = () => (
        <Image
            source={{
                uri: bonsaiUri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const monsterra = () => (
        <Image
            source={{
                uri: monsterraUri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const grass = () => (
        <Image
            source={{
                uri: grassUri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const kaktus = () => (
        <Image
            source={{
                uri: kaktusUri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const kartoffel = () => (
        <Image
            source={{
                uri: kartoffelUri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    ////////// eyes //////////////////

    const eyesUrls = [
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565789/eyes1_egyf1a.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584687/eyes2_wqf55z.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584688/eyes3_f2ceki.png',
        },
    ];

    const eyes1 = () => (
        <Image
            source={{
                uri: eyes1Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const eyes2 = () => (
        <Image
            source={{
                uri: eyes2Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const eyes3 = () => (
        <Image
            source={{
                uri: eyes3Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    ////////////////// mouths //////////////////

    const mouthUrls = [
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779565762/mouth1_l43lzb.png',
        },
        {
            uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1779584419/mouth2_jltgen.png',
        },
    ];

    const mouth1 = () => (
        <Image
            source={{
                uri: mouth1Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const mouth2 = () => (
        <Image
            source={{
                uri: mouth2Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    /////////// hats //////////////////

    const hat1 = () => (
        <Image
            source={{
                uri: hat1Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    /////// glasses //////////////////

    const glasses1 = () => (
        <Image
            source={{
                uri: glasses1Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const glasses2 = () => (
        <Image
            source={{
                uri: glasses2Uri,
            }}
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
            }}
            contentFit="contain"
        />
    );

    const emptyElement = () => <View />;

    const [currentVase, setCurrentVase] = useState<React.JSX.Element>(Vase1());
    const [currentVaseUrl, setCurrentVaseUrl] = useState<string>(
        vaseUrls[0].uri,
    );
    const [vaseIndex, setVaseIndex] = useState<number>(0);

    const [currentHat, setCurrentHat] =
        useState<React.JSX.Element>(emptyElement());
    const [hatIndex, setHatIndex] = useState<number>(0);

    const [currentGlasses, setCurrentGlasses] =
        useState<React.JSX.Element>(emptyElement());
    const [glassesIndex, setGlassesIndex] = useState<number>(0);

    const [currentPlant, setCurrentPlant] =
        useState<React.JSX.Element>(bonsai());
    const [currentPlantUrl, setCurrentPlantUrl] = useState<string>(
        plantUrls[0].uri,
    );
    const [plantIndex, setPlantIndex] = useState<number>(0);

    const [currentEyes, setCurrentEyes] = useState<React.JSX.Element>(eyes1());
    const [currentEyesUrl, setCurrentEyesUrl] = useState<string>(
        eyesUrls[0].uri,
    );
    const [eyesIndex, setEyesIndex] = useState<number>(0);

    const [currentMouth, setCurrentMouth] =
        useState<React.JSX.Element>(mouth1());
    const [currentMouthUrl, setCurrentMouthUrl] = useState<string>(
        mouthUrls[0].uri,
    );
    const [mouthIndex, setMouthIndex] = useState<number>(0);

    const vases = [Vase1, Vase2, Vase3];
    const plants = [bonsai, monsterra, grass, kaktus, kartoffel];
    const eyes = [eyes1, eyes2, eyes3];
    const mouths = [mouth1, mouth2];
    const hats = [emptyElement, hat1];
    const glasses = [emptyElement, glasses1, glasses2];

    function handleChangeVase() {
        //console.log('Vase wechseln');
        const newIndex = (vaseIndex + 1) % vases.length;
        setVaseIndex(newIndex);
        //console.log('Neuer Vase Index: ' + newIndex);
        setCurrentVase(vases[newIndex]());
        setCurrentVaseUrl(vaseUrls[newIndex].uri);
    }

    function handleChangePlant() {
        //console.log('Pflanze wechseln');
        const newIndex = (plantIndex + 1) % plants.length;
        setPlantIndex(newIndex);
        //console.log('Neuer Pflanzen Index: ' + newIndex);
        setCurrentPlant(plants[newIndex]());
        setCurrentPlantUrl(plantUrls[newIndex].uri);
    }

    function handleChangeEyes() {
        //console.log('Augen wechseln');
        const newIndex = (eyesIndex + 1) % eyes.length;
        setEyesIndex(newIndex);
        //console.log('Neuer Augen Index: ' + newIndex);
        setCurrentEyes(eyes[newIndex]());
        setCurrentEyesUrl(eyesUrls[newIndex].uri);
    }

    function handleChangeMouth() {
        //console.log('Mund wechseln');
        const newIndex = (mouthIndex + 1) % mouths.length;
        setMouthIndex(newIndex);
        //console.log('Neuer Mund Index: ' + newIndex);
        setCurrentMouth(mouths[newIndex]());
        setCurrentMouthUrl(mouthUrls[newIndex].uri);
    }



    function handleChangeHat() {
        //console.log('Hut wechseln');
        const newIndex = (hatIndex + 1) % hats.length;
        setHatIndex(newIndex);
        //console.log('Neuer Hut Index: ' + newIndex);
        setCurrentHat(hats[newIndex]());
    }

    function handleChangeGlasses() {
        //console.log('Brille wechseln');
        const newIndex = (glassesIndex + 1) % glasses.length;
        setGlassesIndex(newIndex);
        //console.log('Neuer Brillen Index: ' + newIndex);
        setCurrentGlasses(glasses[newIndex]());
    }


    // Funktion kümmert sich um den Upload der Fotos (wenn vorhanden) und gibt die beiden URLs zurück, damit diese in Firestore gespeichert werden können
    async function uploadImages(): Promise<{
        cloudinaryLeafURL: string;
        cloudinaryFlowerURL: string;
    }> {
        // laedt beide bilder gleichzeitig hoch,
        // falls uriFlower undefined ist -> gibt an der 2. stelle automatisch einen leeren string zurueck
        const [cloudinaryLeafURL, cloudinaryFlowerURL] = await uploadMultipleImages([
            params.uriLeaf,
            params.uriFlower,
        ]);

        return { cloudinaryLeafURL, cloudinaryFlowerURL };
    }

    async function savePlant(skipCustomization: boolean = false) {
        // show loading-indicator
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanzenbilder werden hochgeladen');

        // first upload the images and get the urls to store them in firestore
        const { cloudinaryLeafURL, cloudinaryFlowerURL } = await uploadImages();

        setloadingIndicatorText(
            'Deine Pflanze muss nur noch zum Haushalt hinzugefügt werden',
        );

        // Aufruf auf Firestore, um die Pflanze zu speichern
        try {
            await addDoc(collection(db, 'Plants'), {
                Name: params.name || '',
                Description: params.description || '',
                Alive: true, //hmm? TODO
                Created_at: serverTimestamp(),
                Days_until_fertilising: Number(params.fertDays) || 0,
                Days_until_repotting: Number(params.repotDays) || 0,
                Days_until_watering: Number(params.waterDays) || 0,
                Last_watered: serverTimestamp(),
                Last_fertilised: serverTimestamp(),
                Last_repotted: serverTimestamp(),
                Health: 10,
                Level: 0,
                Light_required: Number(params.lightReq) || 0,
                Room_position: params.roomPosition || '',
                Species: params.species || '',
                householdId: params.householdId || '',
                cloudinaryLeafURL: cloudinaryLeafURL,
                cloudinaryFlowerURL: cloudinaryFlowerURL,
                tamagotchi: {
                    vaseUrl: currentVaseUrl,
                    bodyUrl: currentPlantUrl,
                    eyesUrl: currentEyesUrl,
                    mouthUrl: currentMouthUrl,
                },
            });

            // hide loading-indicator
            setShowLoadingIndicator(false);

            Alert.alert(
                'Pflanze hinzugefügt',
                'Yay! Deine Pflanze wurde dem Haushallt hinzugefügt :)',
                [
                    {
                        text: 'Super!',
                        style: 'cancel',
                    },
                ],
            );
            console.log('Pflanze hinzugefügt: ' + params.name);
            router.dismissAll();
        } catch (error) {
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Deine Pflanze konnte leider nicht hinzugefügt werden',
                [
                    {
                        text: 'ok',
                        style: 'cancel',
                    },
                ],
            );
            console.log(
                `Fehler beim Hinzufügen der Pflanze ${params.name}. \n Error: ${error}`,
            );
        }
    }

    async function updatePlant(skipCustomization: boolean = false) {
        // show loading-indicator
        setShowLoadingIndicator(true);
        setloadingIndicatorText(
            'Deine Pflanze wird aktualisiert',
        );

        // Aufruf auf Firestore, um die Pflanze zu speichern
        try {

            if (!params.plantId) {
                return;
            }
            const plantRef = doc(db, "Plants", params.plantId);

            await updateDoc(plantRef, {
                Name: params.name || '',
                Description: params.description || '',
                Days_until_fertilising: Number(params.fertDays) || 0,
                Days_until_repotting: Number(params.repotDays) || 0,
                Days_until_watering: Number(params.waterDays) || 0,
                Light_required: Number(params.lightReq) || 0,
                Room_position: params.roomPosition || '',
                householdId: params.householdId || '',
                tamagotchi: {
                    vaseUrl: currentVaseUrl,
                    bodyUrl: currentPlantUrl,
                    eyesUrl: currentEyesUrl,
                    mouthUrl: currentMouthUrl,
                },
            });

            // hide loading-indicator
            setShowLoadingIndicator(false);

            Alert.alert(
                'Pflanze hinzugefügt',
                'Yay! Deine Pflanze wurde dem Haushallt hinzugefügt :)',
                [
                    {
                        text: 'Super!',
                        style: 'cancel',
                    },
                ],
            );
            console.log('Pflanze hinzugefügt: ' + params.name);
            router.dismissAll();
        } catch (error) {
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Deine Pflanze konnte leider nicht hinzugefügt werden',
                [
                    {
                        text: 'ok',
                        style: 'cancel',
                    },
                ],
            );
            console.log(
                `Fehler beim Hinzufügen der Pflanze ${params.name}. \n Error: ${error}`,
            );
        }
    }

    async function updatePlant(skipCustomization: boolean = false) {
        // show loading-indicator
        setShowLoadingIndicator(true);
        setloadingIndicatorText(
            'Deine Pflanze wird aktualisiert',
        );

        // Aufruf auf Firestore, um die Pflanze zu speichern
        try {

            if (!params.plantId) {
                return;
            }
            const plantRef = doc(db, "Plants", params.plantId);

            await updateDoc(plantRef, {
                Name: params.name || '',
                Description: params.description || '',
                Days_until_fertilising: Number(params.fertDays) || 0,
                Days_until_repotting: Number(params.repotDays) || 0,
                Days_until_watering: Number(params.waterDays) || 0,
                Light_required: Number(params.lightReq) || 0,
                Room_position: params.roomPosition || '',
                householdId: params.householdId || '',
                tamagotchi: {
                    vaseUrl: currentVaseUrl,
                    bodyUrl: currentPlantUrl,
                    eyesUrl: currentEyesUrl,
                    mouthUrl: currentMouthUrl,
                },
            });

            // hide loading-indicator
            setShowLoadingIndicator(false);

            Alert.alert(
                'Pflanze hinzugefügt',
                'Yay! Deine Pflanze wurde dem Haushallt hinzugefügt :)',
                [
                    {
                        text: 'Super!',
                        style: 'cancel',
                    },
                ],
            );
            console.log('Pflanze hinzugefügt: ' + params.name);
        } catch (error) {
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Deine Pflanze konnte leider nicht hinzugefügt werden',
                [
                    {
                        text: 'ok',
                        style: 'cancel',
                    },
                ],
            );
            console.log(
                `Fehler beim Hinzufügen der Pflanze ${params.name}. \n Error: ${error}`,
            );
        }
    }

    const renderContent = () => {
        if (activeTab === 'Körper') {
            return (
                <View style={styles.switchLayerRow}>
                    {/* VASE */}
                    <Pressable
                        onPress={handleChangeVase}
                        style={styles.switchLayer}
                    >
                        <Icons.pot.Lib
                            name="pot-outline"
                            size={18}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Vase{'\n'}wechseln
                        </Text>

                        {/* Punkte */}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    vaseIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    vaseIndex === 1 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    vaseIndex === 2 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>

                    {/* PFLANZE*/}
                    <Pressable
                        onPress={handleChangePlant}
                        style={styles.switchLayer}
                    >
                        <Icons.flower.Lib
                            name="flower"
                            size={16}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Pflanze{'\n'}wechseln
                        </Text>

                        {/* Punkte*/}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    plantIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    plantIndex === 1 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    plantIndex === 2 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    plantIndex === 3 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    plantIndex === 4 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>

                    {/* AUGEN*/}
                    <Pressable
                        onPress={handleChangeEyes}
                        style={styles.switchLayer}
                    >
                        <Icons.eye.Lib
                            name="eye"
                            size={16}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Augen{'\n'}wechseln
                        </Text>

                        {/* Punkte*/}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    eyesIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    eyesIndex === 1 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    eyesIndex === 2 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>

                    {/* MUND*/}
                    <Pressable
                        onPress={handleChangeMouth}
                        style={styles.switchLayer}
                    >
                        <Icons.mouth.Lib
                            name="eye-closed"
                            size={16}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Mund{'\n'}wechseln
                        </Text>
                        {/* Punkte */}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    mouthIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    mouthIndex === 1 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>
                </View>
            );
        }
        if (activeTab === 'Blätter') {
            return (
                <View style={styles.switchLayerRow}>
                    <Pressable
                        onPress={handleChangeHat}
                        style={styles.switchLayer}
                    >
                        <Icons.mouth.Lib
                            name="eye-closed"
                            size={16}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Hut{'\n'}wechseln
                        </Text>
                        {/* Punkte */}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    hatIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    hatIndex === 1 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>

                    <Pressable
                        onPress={handleChangeGlasses}
                        style={styles.switchLayer}
                    >
                        <Icons.mouth.Lib
                            name="eye-closed"
                            size={16}
                            color={colors.green.success700}
                            style={{ marginBottom: 4 }}
                        />
                        <Text style={styles.switchLayerText}>
                            Brille{'\n'}wechseln
                        </Text>
                        {/* Punkte */}
                        <View style={styles.dotContainer}>
                            <View
                                style={[
                                    styles.dot,
                                    glassesIndex === 0 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    glassesIndex === 1 && styles.dotActive,
                                ]}
                            />
                            <View
                                style={[
                                    styles.dot,
                                    glassesIndex === 2 && styles.dotActive,
                                ]}
                            />
                        </View>
                    </Pressable>

                    {/* <Pressable
                        onPress={() => setLeafShape('Fächer')}
                        style={[
                            styles.optionCard,
                            leafShape === 'Fächer' && styles.optionCardActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.optionText,
                                leafShape === 'Fächer' &&
                                styles.optionTextActive,
                            ]}
                        >
                            Fächer
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setLeafShape('Kaktus')}
                        style={[
                            styles.optionCard,
                            leafShape === 'Kaktus' && styles.optionCardActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.optionText,
                                leafShape === 'Kaktus' &&
                                styles.optionTextActive,
                            ]}
                        >
                            Kaktus
                        </Text>
                    </Pressable> */}
                </View>
            );
        }

        if (activeTab === 'Topf') {
            return (
                <ScrollView
                    horizontal
                    contentContainerStyle={styles.optionsScroll}
                >
                    {/* <Pressable
                        onPress={() => setPotShape('Klassisch')}
                        style={[
                            styles.optionCard,
                            potShape === 'Klassisch' && styles.optionCardActive,
                        ]}
                    >
                        <View
                            style={[
                                styles.placeholderMiniPot,
                                { backgroundColor: potColor, height: 25 },
                            ]}
                        />
                        <Text
                            style={[
                                styles.optionText,
                                potShape === 'Klassisch' &&
                                styles.optionTextActive,
                            ]}
                        >
                            Klassisch
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setPotShape('Rund')}
                        style={[
                            styles.optionCard,
                            potShape === 'Rund' && styles.optionCardActive,
                        ]}
                    >
                        <View
                            style={[
                                styles.placeholderMiniPot,
                                { backgroundColor: potColor, height: 25 },
                            ]}
                        />
                        <Text
                            style={[
                                styles.optionText,
                                potShape === 'Rund' && styles.optionTextActive,
                            ]}
                        >
                            Rund
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setPotShape('Hoch')}
                        style={[
                            styles.optionCard,
                            potShape === 'Hoch' && styles.optionCardActive,
                        ]}
                    >
                        <View
                            style={[
                                styles.placeholderMiniPot,
                                { backgroundColor: potColor, height: 40 },
                            ]}
                        />
                        <Text
                            style={[
                                styles.optionText,
                                potShape === 'Hoch' && styles.optionTextActive,
                            ]}
                        >
                            Hoch
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setPotShape('Kasten')}
                        style={[
                            styles.optionCard,
                            potShape === 'Kasten' && styles.optionCardActive,
                        ]}
                    >
                        <View
                            style={[
                                styles.placeholderMiniPot,
                                { backgroundColor: potColor, height: 25 },
                            ]}
                        />
                        <Text
                            style={[
                                styles.optionText,
                                potShape === 'Kasten' &&
                                styles.optionTextActive,
                            ]}
                        >
                            Kasten
                        </Text>
                    </Pressable> */}
                </ScrollView>
            );
        }
        if (activeTab === 'Farbe') {
            return (
                <View style={{ flex: 1 }}>
                    <Text style={styles.colorSectionTitle}>KÖRPERFARBE</Text>
                    <ScrollView
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={[
                            styles.optionsScroll,
                            { paddingBottom: 10 },
                        ]}
                    ></ScrollView>

                    <Text style={styles.colorSectionTitle}>TOPFFARBE</Text>
                    <ScrollView
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.optionsScroll}
                    ></ScrollView>
                </View>
            );
        }
        return null;
    };

    return (
        <View style={styles.container}>
            <Modal
                transparent={true}
                animationType="fade"
                visible={showLoadingIndicator}
            >
                <APILoadingIndicator text={loadingIndicatorText} />
            </Modal>

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Tamagotchi gestalten</Text>
                    <Text style={styles.headerSub}>
                        Passe {params.name || 'deine Pflanze'} an
                    </Text>
                </View>
            </View>

            {/* Tamagotchi preview */}
            <View style={styles.previewContainer}>
                <View style={{ width: 300, height: 200, position: 'relative' }}>
                    <ColorMatrix matrix={universalMatrice}>
                        {currentVase}
                        {currentPlant}
                        {currentEyes}
                        {currentMouth}
                        {currentHat}
                        {currentGlasses}
                    </ColorMatrix>
                </View>
                <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={6}
                    step={0.1}
                    value={hueAngle}
                    onValueChange={setHueAngle}
                />
                <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={6}
                    step={0.1}
                    value={saturation}
                    onValueChange={setSaturation}
                />
                <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={6}
                    step={0.1}
                    value={currentContrast}
                    onValueChange={setContrast}
                />
                {/* <View
                    style={[
                        styles.tamagotchiPot,
                        {
                            backgroundColor: potColor,
                        },
                    ]}
                /> */}
            </View>

            {/* Customization Menü */}
            <View
                style={[
                    styles.menuContainer,
                    { paddingBottom: insets.bottom + 35 },
                ]}
            >
                <View style={styles.tabRow}>
                    <TabItem
                        title="Avatar"
                        icon="leaf"
                        isActive={activeTab === 'Körper'}
                        onPress={() => setActiveTab('Körper')}
                    />

                    <TabItem
                        title="Accessoires"
                        icon="leaf"
                        isActive={activeTab === 'Blätter'}
                        onPress={() => setActiveTab('Blätter')}
                    />
                    {/* 
                    <TabItem
                        title="Topf"
                        icon="archive"
                        isActive={activeTab === 'Topf'}
                        onPress={() => setActiveTab('Topf')}
                    />
                    <TabItem
                        title="Farbe"
                        icon="image"
                        isActive={activeTab === 'Farbe'}
                        onPress={() => setActiveTab('Farbe')}
                    /> */}
                </View>

                <View style={styles.contentArea}>{renderContent()}</View>

                <View style={styles.bottomButtons}>
                    <Pressable
                        style={styles.saveBtn}
                        onPress={() => params.plantId ? updatePlant() : savePlant(false)}
                    >
                        {params.plantId ?
                            <Text style={styles.saveBtnText}>
                                {params.name || 'Pflanze'} speichern
                            </Text>
                            :
                            <Text style={styles.saveBtnText}>
                                {params.name || 'Pflanze'} hinzufügen
                            </Text>
                        }
                    </Pressable>
                    {/* <Pressable
                        style={styles.skipBtn}
                        onPress={() => savePlant(true)}
                    >
                        <Text style={styles.skipBtnText}>Überspringen</Text>
                    </Pressable> */}
                </View>
            </View>
        </View>
    );
}

// Komponente für die Tabs
const TabItem = ({ title, icon, isActive, onPress }: any) => (
    <Pressable
        onPress={onPress}
        style={[styles.tabItem, isActive && styles.tabItemActive]} //damit grüne linie um auswahl is
    >
        <Icons.leaf.Lib
            name={icon}
            size={20}
            color={isActive ? colors.green.success700 : colors.text.secondary}
        />
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
            {title}
        </Text>
    </Pressable>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 20,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
    },

    headerSub: {
        fontSize: 13,
        color: colors.text.secondary,
    },

    // Vorschau
    previewContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 120,
    },
    tamagotchiBody: {
        width: 150,
        height: 130,
    },
    tamagotchiPot: {
        width: 100,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        marginTop: -5,
    },

    // Menübox wo die Optionen drin sind
    menuContainer: {
        backgroundColor: colors.background.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 20,
        paddingBottom: 35,
        marginTop: 20,
        elevation: 10,
        shadowColor: colors.black.black,
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },

    //für die 4 tabs nebeneinander
    tabRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderBottomWidth: 1,
        borderBottomColor: colors.green.detailA,
        paddingBottom: 10,
        marginBottom: 20,
    },

    //einzeilner Tab Knopf
    tabItem: {
        alignItems: 'center',
        padding: 5,
        flex: 1,
    },

    tabItemActive: {
        borderBottomWidth: 2,
        borderBottomColor: colors.green.success700,
        paddingBottom: 3,
    },
    tabText: {
        fontSize: 12,
        color: colors.text.secondary,
        marginTop: 4,
    },
    tabTextActive: {
        color: colors.green.success700,
        fontWeight: 'bold',
    },

    contentArea: {
        minHeight: 140,
        marginBottom: 15,
    },

    optionsScroll: {
        gap: 15,
        paddingRight: 20,
    },

    //Nicht ausgewählte Karte
    optionCard: {
        width: 85,
        height: 110,
        backgroundColor: colors.background.white,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },

    //für den grünen Rahmen umm die tatsächlichen Körper/Topf etc Optionen
    optionCardActive: {
        borderColor: colors.green.success700,
        backgroundColor: colors.background.white,
    },

    //Vorschau in den Optionen
    placeholderMini: { width: 45, height: 40, marginBottom: 10 },
    placeholderMiniPot: {
        width: 35,
        marginBottom: 10,
        borderRadius: 4,
    },

    optionText: {
        fontSize: 12,
        color: colors.text.main,
        fontWeight: '500',
    },

    optionTextActive: {
        color: colors.green.success700,
        fontWeight: 'bold',
    },

    //Farb Tab
    colorSectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.text.secondary,
        marginBottom: 10,
        marginTop: 5,
        letterSpacing: 1,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 15,
    },
    colorCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 3,
        borderColor: 'transparent',
    },

    colorCircleActive: {
        borderColor: colors.text.main,
    },

    // Buttons Unten
    bottomButtons: { gap: 10 },
    saveBtn: {
        backgroundColor: colors.green.success700,
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        width: '100%',
    },
    saveBtnText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    skipBtn: {
        backgroundColor: 'transparent',
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.background.white,
    },
    skipBtnText: {
        color: colors.text.secondary,
        fontWeight: '600',
        fontSize: 15,
    },

    switchLayerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 6,
        width: '100%',
    },

    switchLayerText: {
        color: colors.green.success700,
        fontSize: 11,
        fontWeight: '600',
        textAlign: 'center',
        lineHeight: 14,
    },
    switchLayer: {
        flex: 1,
        minHeight: 100,
        backgroundColor: colors.green.lightGreen,
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 16,
        paddingHorizontal: 4,
        paddingVertical: 10,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2,
    },

    dotContainer: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: colors.text.blueGray, // Inaktiver Punkt
    },
    dotActive: {
        backgroundColor: colors.green.success700, // Aktiver Punkt
        width: 6,
        height: 6,
    },
    slider: { width: 300, height: 10, marginTop: 5 },
});
