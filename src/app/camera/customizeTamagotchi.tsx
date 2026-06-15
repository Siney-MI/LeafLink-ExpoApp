import {
    addDoc,
    collection,
    getFirestore,
    serverTimestamp,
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
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { uploadMultipleImages } from '../../utils/cloudinary';

import Slider from '@react-native-community/slider';
import {
    ColorMatrix,
    concatColorMatrices,
    contrast,
    hueRotate,
    saturate,
} from 'react-native-color-matrix-image-filters';
import { TamagotchiTabs } from '../../components/ownComponents/tamagotchi/TamagotchiTabs';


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
    }>();

    const insets = useSafeAreaInsets();

    const db = getFirestore();

    const [activeTab, setActiveTab] = useState('Vase');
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

  const vaseUrls = [{ uri: vase1Uri }, { uri: vase2Uri }, { uri: vase3Uri }];

  const plantUrls = [
        { uri: bonsaiUri },
        { uri: monsterraUri },
        { uri: grassUri },
        { uri: kaktusUri },
        { uri: kartoffelUri } // Kartoffel ??
    ];

    const eyesUrls = [{ uri: eyes1Uri }, { uri: eyes2Uri }, { uri: eyes3Uri }];
    const mouthUrls = [{ uri: mouth1Uri }, { uri: mouth2Uri }];
    const hatUrls = [{ uri: '' }, { uri: hat1Uri }]; //Leerer String, falls kein Hut oder so da sein soll :)
    const glassesUrls = [{ uri: '' }, { uri: glasses1Uri }, { uri: glasses2Uri }];  //Hier auch bleb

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

    const vases = [Vase1, Vase2, Vase3];
    const plants = [bonsai, monsterra, grass, kaktus, kartoffel];
    const eyes = [eyes1, eyes2, eyes3];
    const mouths = [mouth1, mouth2];
    const hats = [emptyElement, hat1];
    const glasses = [emptyElement, glasses1, glasses2];



    const [currentVase, setCurrentVase] = useState<React.JSX.Element>(Vase1());
    const [currentVaseUrl, setCurrentVaseUrl] = useState<string>(vaseUrls[0].uri,);
    const [vaseIndex, setVaseIndex] = useState<number>(0);
    
    const [currentPlant, setCurrentPlant] = useState<React.JSX.Element>(bonsai());
    const [currentPlantUrl, setCurrentPlantUrl] = useState<string>(plantUrls[0].uri,);
    const [plantIndex, setPlantIndex] = useState<number>(0);

    const [currentEyes, setCurrentEyes] = useState<React.JSX.Element>(eyes1());
    const [currentEyesUrl, setCurrentEyesUrl] = useState<string>(eyesUrls[0].uri,);
    const [eyesIndex, setEyesIndex] = useState<number>(0);

    const [currentMouth, setCurrentMouth] = useState<React.JSX.Element>(mouth1());
    const [currentMouthUrl, setCurrentMouthUrl] = useState<string>(mouthUrls[0].uri,);
    const [mouthIndex, setMouthIndex] = useState<number>(0);

    const [currentHat, setCurrentHat] =useState<React.JSX.Element>(emptyElement());
    const [hatIndex, setHatIndex] = useState<number>(0);

    const [currentGlasses, setCurrentGlasses] = useState<React.JSX.Element>(emptyElement());
    const [glassesIndex, setGlassesIndex] = useState<number>(0);

    
    function handleChangeVase(index: number) {
        //console.log('Vase wechseln');
        //const newIndex = (vaseIndex + 1) % vases.length;
        setVaseIndex(index);
        //console.log('Neuer Vase Index: ' + newIndex);
        setCurrentVase(vases[index]());
        setCurrentVaseUrl(vaseUrls[index].uri);
    }

    function handleChangePlant(index: number) {
        //console.log('Pflanze wechseln');
        //const newIndex = (plantIndex + 1) % plants.length;
        setPlantIndex(index);
        //console.log('Neuer Pflanzen Index: ' + newIndex);
        setCurrentPlant(plants[index]());
        setCurrentPlantUrl(plantUrls[index].uri);
    }

    function handleChangeEyes(index: number) {
        //console.log('Augen wechseln');
        //const newIndex = (eyesIndex + 1) % eyes.length;
        setEyesIndex(index);
        //console.log('Neuer Augen Index: ' + newIndex);
        setCurrentEyes(eyes[index]());
        setCurrentEyesUrl(eyesUrls[index].uri);
    }

    function handleChangeMouth(index: number) {
        //console.log('Mund wechseln');
        //const newIndex = (mouthIndex + 1) % mouths.length;
        setMouthIndex(index);
        //console.log('Neuer Mund Index: ' + newIndex);
        setCurrentMouth(mouths[index]());
        setCurrentMouthUrl(mouthUrls[index].uri);
    }


    function handleChangeHat(index: number) {
        //console.log('Hut wechseln');
        //const newIndex = (hatIndex + 1) % hats.length;
        setHatIndex(index);
        //console.log('Neuer Hut Index: ' + newIndex);
        setCurrentHat(hats[index]());
    }

    function handleChangeGlasses(index: number) {
        //console.log('Brille wechseln');
        //const newIndex = (glassesIndex + 1) % glasses.length;
        setGlassesIndex(index);
        //console.log('Neuer Brillen Index: ' + newIndex);
        setCurrentGlasses(glasses[index]());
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

    const renderContent = () => {
        if (activeTab === 'Vase') {
            return (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                    {/* Vase 0 */}
                    <Pressable onPress={() => handleChangeVase(0)} style={[styles.optionCard, vaseIndex === 0 && styles.optionCardActive]}>
                        <Image source={{ uri: vaseUrls[0].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Vase 1 */}
                    <Pressable onPress={() => handleChangeVase(1)} style={[styles.optionCard, vaseIndex === 1 && styles.optionCardActive]}>
                        <Image source={{ uri: vaseUrls[1].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Vase 2 */}
                    <Pressable onPress={() => handleChangeVase(2)} style={[styles.optionCard, vaseIndex === 2 && styles.optionCardActive]}>
                        <Image source={{ uri: vaseUrls[2].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                </ScrollView>
            );
        }

        if (activeTab === 'Pflanze') {
            return (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                    {/* Bonsai */}
                    <Pressable onPress={() => handleChangePlant(0)} style={[styles.optionCard, plantIndex === 0 && styles.optionCardActive]}>
                        <Image source={{ uri: plantUrls[0].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Monsterra */}
                    <Pressable onPress={() => handleChangePlant(1)} style={[styles.optionCard, plantIndex === 1 && styles.optionCardActive]}>
                        <Image source={{ uri: plantUrls[1].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Grass */}
                    <Pressable onPress={() => handleChangePlant(2)} style={[styles.optionCard, plantIndex === 2 && styles.optionCardActive]}>
                        <Image source={{ uri: plantUrls[2].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Kaktus */}
                    <Pressable onPress={() => handleChangePlant(3)} style={[styles.optionCard, plantIndex === 3 && styles.optionCardActive]}>
                        <Image source={{ uri: plantUrls[3].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                    {/* Kartoffel */}
                    <Pressable onPress={() => handleChangePlant(4)} style={[styles.optionCard, plantIndex === 4 && styles.optionCardActive]}>
                        <Image source={{ uri: plantUrls[4].uri }} style={styles.previewImage} contentFit="contain" />
                    </Pressable>
                </ScrollView>
            );
        }

        if (activeTab === 'Augen') {
            return (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                    {/* Augen 0 */}
                    <Pressable onPress={() => handleChangeEyes(0)} style={[styles.optionCard, eyesIndex === 0 && styles.optionCardActive]}>
                        <Image source={{ uri: eyesUrls[0].uri }} style={styles.previewImageLarge} contentFit="contain" />
                    </Pressable>
                    {/* Augen 1 */}
                    <Pressable onPress={() => handleChangeEyes(1)} style={[styles.optionCard, eyesIndex === 1 && styles.optionCardActive]}>
                        <Image source={{ uri: eyesUrls[1].uri }} style={styles.previewImageLarge} contentFit="contain" />
                    </Pressable>
                    {/* Augen 2 */}
                    <Pressable onPress={() => handleChangeEyes(2)} style={[styles.optionCard, eyesIndex === 2 && styles.optionCardActive]}>
                        <Image source={{ uri: eyesUrls[2].uri }} style={styles.previewImageLarge} contentFit="contain" />
                    </Pressable>
                </ScrollView>
            );
        }
        if (activeTab === 'Mund') {
            return (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                    {/* Mund 0 */}
                    <Pressable onPress={() => handleChangeMouth(0)} style={[styles.optionCard, mouthIndex === 0 && styles.optionCardActive]}>
                        <Image source={{ uri: mouthUrls[0].uri }} style={styles.previewImageLarge} contentFit="contain" />
                    </Pressable>
                    {/* Mund 1 */}
                    <Pressable onPress={() => handleChangeMouth(1)} style={[styles.optionCard, mouthIndex === 1 && styles.optionCardActive]}>
                        <Image source={{ uri: mouthUrls[1].uri }} style={styles.previewImageLarge} contentFit="contain" />
                    </Pressable>
                </ScrollView>
            );
        }

        if (activeTab === 'Accessoires') {
            return (
                <View style={{ flex: 1, gap: 15 }}>
                    
                    {/* HÜTE */}
                    <View>
                        <Text style={styles.sectionTitle}>HUT</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                            {/* Kein Hut */}
                            <Pressable onPress={() => handleChangeHat(0)} style={[styles.optionCard, hatIndex === 0 && styles.optionCardActive]}>
                                 <Icons.block.Lib
                                    name="block"
                                    size={30}
                                    color={colors.black.black}
                                    />
                            </Pressable>
                            {/* Hut 1 */}
                            <Pressable onPress={() => handleChangeHat(1)} style={[styles.optionCard, hatIndex === 1 && styles.optionCardActive]}>
                                <Image source={{ uri: hatUrls[1].uri }} style={styles.previewImage} contentFit="contain" />
                            </Pressable>


                            <View style={styles.itemWrapper}>
                                <View style={[styles.optionCard, styles.optionCardLocked]}>
                                    <Icons.block.Lib name="lock" size={24} color={colors.text.blueGray} />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                            <View style={styles.itemWrapper}>
                                <View style={[styles.optionCard, styles.optionCardLocked]}>
                                    <Icons.lock.Lib name="lock" size={24} color={colors.text.blueGray} />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>
                            <View style={styles.itemWrapper}>
                                <View style={[styles.optionCard, styles.optionCardLocked]}>
                                    <Icons.lock.Lib name="lock" size={24} color={colors.text.blueGray} />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                        </ScrollView>
                    </View>

                    {/* BRILLEN */}
                    <View>
                        <Text style={styles.sectionTitle}>BRILLE</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsScroll}>
                            {/* Keine Brille */}
                            <Pressable onPress={() => handleChangeGlasses(0)} style={[styles.optionCard, glassesIndex === 0 && styles.optionCardActive]}>
                                <Icons.block.Lib
                                    name="block"
                                    size={30}
                                    color={colors.black.black}
                                    />
                            </Pressable>
                            {/* Brille 1 */}
                            <Pressable onPress={() => handleChangeGlasses(1)} style={[styles.optionCard, glassesIndex === 1 && styles.optionCardActive]}>
                                <Image source={{ uri: glassesUrls[1].uri }} style={styles.previewImage} contentFit="contain" />
                            </Pressable>
                            {/* Brille 2 */}
                            <Pressable onPress={() => handleChangeGlasses(2)} style={[styles.optionCard, glassesIndex === 2 && styles.optionCardActive]}>
                                <Image source={{ uri: glassesUrls[2].uri }} style={styles.previewImage} contentFit="contain" />
                            </Pressable>

                            <View style={styles.itemWrapper}>
                                <View style={[styles.optionCard, styles.optionCardLocked]}>
                                    <Icons.block.Lib name="lock" size={24} color={colors.text.blueGray} />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                             <View style={styles.itemWrapper}>
                                <View style={[styles.optionCard, styles.optionCardLocked]}>
                                    <Icons.block.Lib name="lock" size={24} color={colors.text.blueGray} />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                        </ScrollView>
                    </View>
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
           <View style={[styles.topSection, { paddingTop: insets.top }]}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.headerSub}>
                            {params.name || 'Deine Pflanze'}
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

            </View>
            </View>

            <View style={[styles.menuContainer, { paddingBottom: insets.bottom }]}>
                <View style={{ paddingBottom: 10 }}>
                    <TamagotchiTabs activeTab={activeTab} setActiveTab={setActiveTab} />
                </View>


                <ScrollView 
                    key={activeTab} //damit nur beim aktiven tab gescrollt wird 
                    style={styles.contentScrollArea} 
                    contentContainerStyle={{ paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    bounces={false} 
                >
                    <View style={styles.contentArea}>{renderContent()}</View>
                    <View style={styles.bottomButtons}>
                        <Pressable style={styles.saveBtn} onPress={() => savePlant(false)}>
                            <Icons.save.Lib
                                name="save"
                                size={22}
                                color={colors.background.white}
                                />

                            <Text style={styles.saveBtnText}>{params.name || 'Pflanze'} speichern</Text>
                        </Pressable>
                        <Pressable style={styles.skipBtn} onPress={() => savePlant(true)}>
                            <Text style={styles.skipBtnText}>Überspringen</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
  container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    topSection: {
        backgroundColor: colors.background.background,
        zIndex: 10,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingBottom: 5,
        width: '100%',
    },
    
    headerSub: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
        textAlign: 'center',
    },
    previewContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 10,
        width: '100%',
    },
    absoluteImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    slider: { 
        width: 300, 
        height: 30, 
        marginVertical: 2 
    },
    menuContainer: {
        flex: 1,
        backgroundColor: colors.background.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
        paddingTop: 20,
        elevation: 10,
        shadowColor: colors.black.black,
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    contentScrollArea: {
        flex: 1,
    },
    contentArea: {
        marginBottom: 20,
    },
    optionsScroll: {
        gap: 12,
        paddingRight: 20,
    },
   
    itemWrapper: {
        alignItems: 'center',
        gap: 6, 
    },
    optionCard: {
        width: 75, 
        height: 75,
        backgroundColor: colors.green.lightGreen, 
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    optionCardActive: {
        borderColor: colors.green.success700,
        backgroundColor: colors.background.white,
    },
    optionCardLocked: {
        backgroundColor: colors.blue.pastelBlue, 
        borderColor: colors.blue.greyBlue,
        borderStyle: 'dashed', // Gestrichelter Rand 
    },
    priceText: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.text.secondary,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: 'bold',
        color: colors.text.secondary,
        marginBottom: 6,
        marginTop: 5,
        letterSpacing: 1,
    },
    previewImage: { 
        width: 50, 
        height: 50 
    },
    previewImageLarge: { 
        width: 65, 
        height: 65 
    },
    bottomButtons: { 
        gap: 10,
        marginTop: 10, 
    },
    saveBtn: {
        backgroundColor: colors.green.success700,
        padding: 18,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap:10,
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
});