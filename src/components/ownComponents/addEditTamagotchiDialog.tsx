import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    where,
} from '@react-native-firebase/firestore';
import { Image } from 'expo-image';
import { router, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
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

import { PlantService } from '../../services/plants/plantService';
/* import Slider from '@react-native-community/slider'; */
import { StackActions } from '@react-navigation/native';
import {
    ColorMatrix,
    concatColorMatrices,
    contrast,
    hueRotate,
    saturate,
} from 'react-native-color-matrix-image-filters';
import ColorPicker, { HueSlider } from 'reanimated-color-picker';
import { CloudinaryRenderer } from '../../components/ownComponents/tamagotchi/CloudinaryRenderer';
import { TamagotchiTabs } from '../../components/ownComponents/tamagotchi/TamagotchiTabs';
import { TAMAGOTCHI_ASSETS } from '../../constants/tamagotchiAssets';
import { checkAndUnlockFirstPlant } from '../../services/achievements/achievementService';

import { runOnJS } from 'react-native-reanimated';
import { purchaseCosmetic } from '../../app/games/saveAmber';
import { HouseholdService } from '../../services/households/householdService';
import { Amber } from '../../utils/renderTamagotchi';

interface CustomizeTamagotchiProps {
    plantId?: string;
    uriLeaf?: string;
    uriFlower?: string;
    name: string;
    nickName: string;
    description: string;
    species: string;
    roomPosition: string;
    householdId: string;
    waterDays: number;
    fertDays: number;
    repotDays: number;
    lightReq: number;
    vaseUrl: string;
    bodyUrl: string;
    eyesUrl: string;
    mouthUrl: string;
    glassesUrl: string;
    hatUrl: string;
    propHueAngle: number;
}

export default function CustomizeTamagotchi({
    plantId,
    uriLeaf,
    uriFlower,
    name,
    nickName,
    description,
    species,
    roomPosition,
    householdId,
    waterDays,
    fertDays,
    repotDays,
    lightReq,
    vaseUrl,
    bodyUrl,
    eyesUrl,
    mouthUrl,
    glassesUrl,
    hatUrl,
    propHueAngle,
}: CustomizeTamagotchiProps) {
    const insets = useSafeAreaInsets();

    const navigation = useNavigation();

    const db = getFirestore();

    const [activeTab, setActiveTab] = useState('Vase');

    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');

    const [hueAngle, setHueAngle] = useState<number>(propHueAngle || 0);
    const [saturation, setSaturation] = useState<number>(1);
    const [currentContrast, setContrast] = useState<number>(1);

    const universalMatrice = concatColorMatrices(
        hueRotate(hueAngle),
        saturate(saturation),
        contrast(currentContrast),
    );

    const [vaseIndex, setVaseIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.vases.findIndex((vase) => vase.uri === vaseUrl) != -1
            ? TAMAGOTCHI_ASSETS.vases.findIndex((vase) => vase.uri === vaseUrl)
            : 0,
    );

    const [plantIndex, setPlantIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.plants.findIndex((plant) => plant.uri === bodyUrl) !=
            -1
            ? TAMAGOTCHI_ASSETS.plants.findIndex(
                  (plant) => plant.uri === bodyUrl,
              )
            : 0,
    );

    const [eyesIndex, setEyesIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.eyes.findIndex((eye) => eye.uri === eyesUrl) != -1
            ? TAMAGOTCHI_ASSETS.eyes.findIndex((eye) => eye.uri === eyesUrl)
            : 0,
    );

    const [mouthIndex, setMouthIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.mouths.findIndex((mouth) => mouth.uri === mouthUrl) !=
            -1
            ? TAMAGOTCHI_ASSETS.mouths.findIndex(
                  (mouth) => mouth.uri === mouthUrl,
              )
            : 0,
    );

    const [hatIndex, setHatIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.hats.findIndex((hat) => hat.uri === hatUrl) != -1
            ? TAMAGOTCHI_ASSETS.hats.findIndex((hat) => hat.uri === hatUrl)
            : 0,
    );

    const [glassesIndex, setGlassesIndex] = useState<number>(
        TAMAGOTCHI_ASSETS.glasses.findIndex(
            (glasses) => glasses.uri === glassesUrl,
        ) != -1
            ? TAMAGOTCHI_ASSETS.glasses.findIndex(
                  (glasses) => glasses.uri === glassesUrl,
              )
            : 0,
    );

    /// useeffect für logik der locked cosmetics in fb

    const [lockedCosmetics, setLockedCosmetics] = useState<
        Record<string, boolean>
    >({});
    const [loadingCosmetics, setLoadingCosmetics] = useState(true);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const setupCosmeticsListener = async () => {
            try {
                const currentHousehold =
                    await HouseholdService.getCurrentHouseholdId();

                if (!currentHousehold) {
                    console.error('Kein aktueller Haushalt gefunden');
                    setLoadingCosmetics(false);
                    return;
                }

                const q = query(
                    collection(db, 'houses'),
                    where('household_id', '==', currentHousehold),
                );
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    console.error('Haushaltsdokument nicht gefunden');
                    setLoadingCosmetics(false);
                    return;
                }

                const houseDocRef = querySnapshot.docs[0].ref;

                unsubscribe = onSnapshot(
                    houseDocRef,
                    (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.data();
                            setLockedCosmetics(data.lockedCosmetics || {});
                        }
                        setLoadingCosmetics(false);
                    },
                    (error) => {
                        console.error(
                            'Fehler beim Laden der Cosmetics:',
                            error,
                        );
                        setLoadingCosmetics(false);
                    },
                );
            } catch (err) {
                console.error('Fehler im Cosmetics-Setup:', err);
                setLoadingCosmetics(false);
            }
        };

        setupCosmeticsListener();

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, []);

    //hsl String ist z.B. so hsl(180, 100%, 50%), wir brauchen aber nur die erste zahl daher der regex quatsch

    const updateHueAngleJS = (hslString: string) => {
        const match = hslString.match(/[\d.]+/); //Regex für um die allererste zusammenhängende Zahl (egal ob mit Punkt oder ohne) zu finden und auszuscheniden
        const hueNumber = match ? parseFloat(match[0]) : 0; //wenn etwas gefunden wird -> nimm den ersten Treffer und wandle ihn von Text in float um, wenn nicht nimm 0 als Notlösung weil sonst immer App crasht lol
        setHueAngle((hueNumber / 360) * (2 * Math.PI)); //hueNumber liegt zwischen 0 und 360 Grad, hueRotate versteht aber nur 0 bis 2 pi, daher müssen wir es umwandeln damit man überhaupt was von der pflanzi sieht
    };

    function handleChangeVase(index: number) {
        //console.log('Vase wechseln');
        setVaseIndex(index);
        //console.log('Neuer Vase Index: ' + newIndex);
    }

    function handleChangePlant(index: number) {
        //console.log('Pflanze wechseln');
        setPlantIndex(index);
        //console.log('Neuer Pflanzen Index: ' + newIndex);
    }

    function handleChangeEyes(index: number) {
        //console.log('Augen wechseln');
        setEyesIndex(index);
        //console.log('Neuer Augen Index: ' + newIndex);
    }

    function handleChangeMouth(index: number) {
        //console.log('Mund wechseln');
        setMouthIndex(index);
        //console.log('Neuer Mund Index: ' + newIndex);
    }

    function handleChangeHat(index: number) {
        //console.log('Hut wechseln');
        if (loadingCosmetics) return;

        const targetHat = TAMAGOTCHI_ASSETS.hats[index];
        const hatUrlParts = targetHat.uri.split('/');
        const fireBaseHatUrl = hatUrlParts[hatUrlParts.length - 1];
        const isLocked = lockedCosmetics[fireBaseHatUrl] === true;
        if (isLocked) {
            return;
        }
        setHatIndex(index);
        //console.log('Neuer Hut Index: ' + newIndex);
    }

    function handleChangeGlasses(index: number) {
        //console.log('Brille wechseln');
        setGlassesIndex(index);
        //console.log('Neuer Brillen Index: ' + newIndex);
    }

    async function buyCosmetic(url: string) {
        const price = 50; // erst mal hard coded Preis
        const result = await purchaseCosmetic(url, price);
        if (result) {
            Alert.alert('Erfolg', 'Gegenstand erfolgreich freigeschaltet!');
            return;
        } else {
            Alert.alert(
                'Oh Nein! :(',
                'Du hast nicht genug Bernsteine!',
            );
        }
        return;
    }

    // Funktion kümmert sich um den Upload der Fotos (wenn vorhanden) und gibt die beiden URLs zurück, damit diese in Firestore gespeichert werden können
    async function uploadImages(): Promise<{
        cloudinaryLeafURL: string;
        cloudinaryFlowerURL: string;
    }> {
        // laedt beide bilder gleichzeitig hoch,
        // falls uriFlower undefined ist -> gibt an der 2. stelle automatisch einen leeren string zurueck
        const [cloudinaryLeafURL, cloudinaryFlowerURL] =
            await uploadMultipleImages([uriLeaf, uriFlower]);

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
                nickName: nickName || '',
                Name: name || '',
                Description: description || '',
                Alive: true, //hmm? TODO
                Created_at: serverTimestamp(),
                Days_until_fertilising: Number(fertDays) || 0,
                Days_until_repotting: Number(repotDays) || 0,
                Days_until_watering: Number(waterDays) || 0,
                Last_watered: serverTimestamp(),
                Last_fertilised: serverTimestamp(),
                Last_repotted: serverTimestamp(),
                Health: 10,
                Level: 0,
                Light_required: Number(lightReq) || 0,
                Room_position: roomPosition || '',
                Species: species || '',
                disease: '', // TODO?
                householdId: householdId || '',
                cloudinaryLeafURL: cloudinaryLeafURL,
                cloudinaryFlowerURL: cloudinaryFlowerURL,
                tamagotchi: {
                    vaseUrl: TAMAGOTCHI_ASSETS.vases[vaseIndex].uri,
                    bodyUrl: TAMAGOTCHI_ASSETS.plants[plantIndex].uri,
                    eyesUrl: TAMAGOTCHI_ASSETS.eyes[eyesIndex].uri,
                    mouthUrl: TAMAGOTCHI_ASSETS.mouths[mouthIndex].uri,
                    hatUrl: TAMAGOTCHI_ASSETS.hats[hatIndex].uri,
                    glassesUrl: TAMAGOTCHI_ASSETS.glasses[glassesIndex].uri,
                    hueAngle: hueAngle,
                },
            });

            if (householdId) {
                await checkAndUnlockFirstPlant(householdId);
            } else {
                console.warn('householdId fehlt!');
            }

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
            console.log('Pflanze hinzugefügt: ' + (nickName || name));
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
                `Fehler beim Hinzufügen der Pflanze ${nickName || name}. \n Error: ${error}`,
            );
        }
    }

    async function updatePlant() {
        // show loading-indicator
        setShowLoadingIndicator(true);

        setloadingIndicatorText('Deine Pflanze wird aktualisiert');

        // Aufruf auf Firestore, um die Pflanze zu speichern
        try {
            const tamagotchiUpdates = {
                vaseUrl: TAMAGOTCHI_ASSETS.vases[vaseIndex].uri,
                bodyUrl: TAMAGOTCHI_ASSETS.plants[plantIndex].uri,
                eyesUrl: TAMAGOTCHI_ASSETS.eyes[eyesIndex].uri,
                mouthUrl: TAMAGOTCHI_ASSETS.mouths[mouthIndex].uri,
                hatUrl: TAMAGOTCHI_ASSETS.hats[hatIndex].uri,
                glassesUrl: TAMAGOTCHI_ASSETS.glasses[glassesIndex].uri,
                hueAngle: hueAngle,
            };

            const updates = {
                // cloudinaryLeafURL: uriLeaf,
                // cloudinaryFlowerURL: uriFlower ? uriFlower : '',
                Name: name,
                nickName: nickName,
                Description: description,
                Species: species,
                Room_position: roomPosition,
                householdId: householdId,
                Days_until_watering: waterDays,
                Days_until_fertilising: fertDays,
                Days_until_repotting: repotDays,
                Light_required: lightReq,
                tamagotchi: tamagotchiUpdates,
            };
            if (plantId) {
                await PlantService.updatePlant(plantId, updates);
            }

            // hide loading-indicator
            setShowLoadingIndicator(false);

            Alert.alert(
                'Pflanze editiert',
                'Yay! Deine Pflanze wurde erfolgreich bearbeitet :)',
                [
                    {
                        text: 'Super!',
                        style: 'cancel',
                    },
                ],
            );
            console.log('Pflanze bearbeitet: ' + (nickName || name));
            navigation.dispatch(StackActions.pop(2)); // im Stack zwei zurückgehen
        } catch (error) {
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Deine Pflanze konnte leider nicht bearbeitet werden',
                [
                    {
                        text: 'ok',
                        style: 'cancel',
                    },
                ],
            );
            console.log(
                `Fehler beim Bearbeiten der Pflanze ${nickName || name}. \n Error: ${error}`,
            );
        }
    }

    const renderContent = () => {
        if (activeTab === 'Vase') {
            return (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.optionsScroll}
                >
                    {/* Vase 0 */}
                    <Pressable
                        onPress={() => handleChangeVase(0)}
                        style={[
                            styles.optionCard,
                            vaseIndex === 0 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.vases[0].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Vase 1 */}
                    <Pressable
                        onPress={() => handleChangeVase(1)}
                        style={[
                            styles.optionCard,
                            vaseIndex === 1 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.vases[1].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Vase 2 */}
                    <Pressable
                        onPress={() => handleChangeVase(2)}
                        style={[
                            styles.optionCard,
                            vaseIndex === 2 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.vases[2].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>

                    <Pressable
                        onPress={() => handleChangeVase(3)}
                        style={[
                            styles.optionCard,
                            vaseIndex === 3 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.vases[3].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                </ScrollView>
            );
        }

        if (activeTab === 'Pflanze') {
            return (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.optionsScroll}
                >
                    {/* Bonsai */}
                    <Pressable
                        onPress={() => handleChangePlant(0)}
                        style={[
                            styles.optionCard,
                            plantIndex === 0 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.plants[0].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Monsterra */}
                    <Pressable
                        onPress={() => handleChangePlant(1)}
                        style={[
                            styles.optionCard,
                            plantIndex === 1 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.plants[1].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Grass */}
                    <Pressable
                        onPress={() => handleChangePlant(2)}
                        style={[
                            styles.optionCard,
                            plantIndex === 2 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.plants[2].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Kaktus */}
                    <Pressable
                        onPress={() => handleChangePlant(3)}
                        style={[
                            styles.optionCard,
                            plantIndex === 3 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.plants[3].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Kartoffel */}
                    <Pressable
                        onPress={() => handleChangePlant(4)}
                        style={[
                            styles.optionCard,
                            plantIndex === 4 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.plants[4].uri }}
                            style={styles.previewImage}
                            contentFit="contain"
                        />
                    </Pressable>
                </ScrollView>
            );
        }

        if (activeTab === 'Augen') {
            return (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.optionsScroll}
                >
                    {/* Augen 0 */}
                    <Pressable
                        onPress={() => handleChangeEyes(0)}
                        style={[
                            styles.optionCard,
                            eyesIndex === 0 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.eyes[0].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Augen 1 */}
                    <Pressable
                        onPress={() => handleChangeEyes(1)}
                        style={[
                            styles.optionCard,
                            eyesIndex === 1 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.eyes[1].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Augen 2 */}
                    <Pressable
                        onPress={() => handleChangeEyes(2)}
                        style={[
                            styles.optionCard,
                            eyesIndex === 2 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.eyes[2].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>

                    <Pressable
                        onPress={() => handleChangeEyes(3)}
                        style={[
                            styles.optionCard,
                            eyesIndex === 3 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.eyes[3].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>
                </ScrollView>
            );
        }
        if (activeTab === 'Mund') {
            return (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.optionsScroll}
                >
                    {/* Mund 0 */}
                    <Pressable
                        onPress={() => handleChangeMouth(0)}
                        style={[
                            styles.optionCard,
                            mouthIndex === 0 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.mouths[0].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>
                    {/* Mund 1 */}
                    <Pressable
                        onPress={() => handleChangeMouth(1)}
                        style={[
                            styles.optionCard,
                            mouthIndex === 1 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.mouths[1].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
                    </Pressable>

                    <Pressable
                        onPress={() => handleChangeMouth(2)}
                        style={[
                            styles.optionCard,
                            mouthIndex === 2 && styles.optionCardActive,
                        ]}
                    >
                        <Image
                            source={{ uri: TAMAGOTCHI_ASSETS.mouths[2].uri }}
                            style={styles.previewImageLarge}
                            contentFit="contain"
                        />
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
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.optionsScroll}
                        >
                            {/* Kein Hut */}
                            <Pressable
                                onPress={() => handleChangeHat(0)}
                                style={[
                                    styles.optionCard,
                                    hatIndex === 0 && styles.optionCardActive,
                                ]}
                            >
                                <Icons.block.Lib
                                    name="block"
                                    size={30}
                                    color={colors.black.black}
                                />
                            </Pressable>
                            {/* Hut 1 */}
                            {(() => {
                                const hatUri = TAMAGOTCHI_ASSETS.hats[1].uri;
                                const hatKey = hatUri.split('/').pop() || '';
                                const isLocked =
                                    lockedCosmetics[hatKey] === true;

                                return (
                                    <Pressable
                                        // Wenn gelockt, macht das Auswählen des Huts keinen Sinn
                                        onPress={() =>
                                            !isLocked && handleChangeHat(1)
                                        }
                                        style={[
                                            styles.optionCard,
                                            hatIndex === 1 &&
                                                styles.optionCardActive,
                                            isLocked && styles.optionCardLocked,
                                        ]}
                                    >
                                        {/* Das Hut-Vorschau-Bild */}
                                        <Image
                                            source={{ uri: hatUri }}
                                            style={styles.previewImage}
                                            contentFit="contain"
                                        />

                                        {/* WENN GESPERRT: Cloudinary-Schloss-Overlay UND Kauf-Button anzeigen */}
                                        {isLocked && (
                                            <>
                                                {/* Dein Cloudinary-Schloss, exakt über das Hutbild gelegt */}
                                                <Image
                                                    source={{
                                                        uri: 'https://res.cloudinary.com/leaflinkbht/image/upload/v1782760198/locked_nb8l8u.png',
                                                    }}
                                                    style={
                                                        styles.lockImageOverlay
                                                    }
                                                    contentFit="contain"
                                                />

                                                {/* Kleiner, umrandeter Kauf-Button */}
                                                <Pressable
                                                    style={
                                                        styles.buyButtonSmall
                                                    }
                                                    onPress={(e) => {
                                                        e.stopPropagation(); // Verhindert das Auslösen der äußeren OptionCard!
                                                        buyCosmetic(hatUri);
                                                    }}
                                                >
                                                    <View>
                                                        <Text
                                                            style={
                                                                styles.buyButtonTextSmall
                                                            }
                                                        >
                                                            50
                                                        </Text>
                                                        <View
                                                            style={
                                                                styles.amberContainer
                                                            }
                                                        >
                                                            <Amber />
                                                        </View>
                                                    </View>
                                                </Pressable>
                                            </>
                                        )}
                                    </Pressable>
                                );
                            })()}

                            <View style={styles.itemWrapper}>
                                <View
                                    style={[
                                        styles.optionCard,
                                        styles.optionCardLocked,
                                    ]}
                                >
                                    <Icons.block.Lib
                                        name="lock"
                                        size={24}
                                        color={colors.text.blueGray}
                                    />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                            <View style={styles.itemWrapper}>
                                <View
                                    style={[
                                        styles.optionCard,
                                        styles.optionCardLocked,
                                    ]}
                                >
                                    <Icons.lock.Lib
                                        name="lock"
                                        size={24}
                                        color={colors.text.blueGray}
                                    />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>
                            <View style={styles.itemWrapper}>
                                <View
                                    style={[
                                        styles.optionCard,
                                        styles.optionCardLocked,
                                    ]}
                                >
                                    <Icons.lock.Lib
                                        name="lock"
                                        size={24}
                                        color={colors.text.blueGray}
                                    />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>
                        </ScrollView>
                    </View>

                    {/* BRILLEN */}
                    <View>
                        <Text style={styles.sectionTitle}>BRILLE</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.optionsScroll}
                        >
                            {/* Keine Brille */}
                            <Pressable
                                onPress={() => handleChangeGlasses(0)}
                                style={[
                                    styles.optionCard,
                                    glassesIndex === 0 &&
                                        styles.optionCardActive,
                                ]}
                            >
                                <Icons.block.Lib
                                    name="block"
                                    size={30}
                                    color={colors.black.black}
                                />
                            </Pressable>
                            {/* Brille 1 */}
                            <Pressable
                                onPress={() => handleChangeGlasses(1)}
                                style={[
                                    styles.optionCard,
                                    glassesIndex === 1 &&
                                        styles.optionCardActive,
                                ]}
                            >
                                <Image
                                    source={{
                                        uri: TAMAGOTCHI_ASSETS.glasses[1].uri,
                                    }}
                                    style={styles.previewImage}
                                    contentFit="contain"
                                />
                            </Pressable>
                            {/* Brille 2 */}
                            <Pressable
                                onPress={() => handleChangeGlasses(2)}
                                style={[
                                    styles.optionCard,
                                    glassesIndex === 2 &&
                                        styles.optionCardActive,
                                ]}
                            >
                                <Image
                                    source={{
                                        uri: TAMAGOTCHI_ASSETS.glasses[2].uri,
                                    }}
                                    style={styles.previewImage}
                                    contentFit="contain"
                                />
                            </Pressable>

                            <View style={styles.itemWrapper}>
                                <View
                                    style={[
                                        styles.optionCard,
                                        styles.optionCardLocked,
                                    ]}
                                >
                                    <Icons.block.Lib
                                        name="lock"
                                        size={24}
                                        color={colors.text.blueGray}
                                    />
                                </View>
                                <Text style={styles.priceText}>???</Text>
                            </View>

                            <View style={styles.itemWrapper}>
                                <View
                                    style={[
                                        styles.optionCard,
                                        styles.optionCardLocked,
                                    ]}
                                >
                                    <Icons.block.Lib
                                        name="lock"
                                        size={24}
                                        color={colors.text.blueGray}
                                    />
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
                            {nickName || name || 'Deine Pflanze'}
                        </Text>
                    </View>
                </View>

                {/* Tamagotchi preview */}
                <View style={styles.previewContainer}>
                    <View
                        style={{
                            width: 300,
                            height: 200,
                            position: 'relative',
                        }}
                    >
                        <View
                            style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <CloudinaryRenderer
                                uri={TAMAGOTCHI_ASSETS.vases[vaseIndex].uri}
                            />
                        </View>
                        <ColorMatrix
                            matrix={universalMatrice}
                            style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <CloudinaryRenderer
                                uri={TAMAGOTCHI_ASSETS.plants[plantIndex].uri}
                            />
                        </ColorMatrix>

                        <View
                            style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <CloudinaryRenderer
                                uri={TAMAGOTCHI_ASSETS.eyes[eyesIndex].uri}
                            />

                            <CloudinaryRenderer
                                uri={TAMAGOTCHI_ASSETS.mouths[mouthIndex].uri}
                            />

                            <CloudinaryRenderer
                                uri={TAMAGOTCHI_ASSETS.hats[hatIndex].uri}
                            />

                            <CloudinaryRenderer
                                uri={
                                    TAMAGOTCHI_ASSETS.glasses[glassesIndex].uri
                                }
                            />
                        </View>
                    </View>

                    {/*  <Slider
                        style={styles.slider}
                        minimumValue={0}
                        maximumValue={6}
                        step={0.1}
                        value={hueAngle}
                        onValueChange={setHueAngle}
                    /> */}

                    <View
                        style={{
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingHorizontal: 20,
                            marginVertical: 10,
                        }}
                    >
                        <ColorPicker
                            style={{ width: 250, marginVertical: 10 }}
                            value="#FF0000" /* damit slider ganz links ist am anfang  */
                            sliderThickness={12}
                            thumbSize={23}
                            onChange={(color) => {
                                'worklet'; //damit reanimated weiß das er auf den schnellen ui-thread die onchange callen soll, sonst wär es sehr laggy
                                runOnJS(updateHueAngleJS)(color.hsl); //Bote für die threads. nimmt sich updateHueAngleJS und den hsl string und übergibt ihm den js thread
                            }}
                        >
                            <HueSlider style={styles.slider} />
                        </ColorPicker>
                    </View>
                </View>
            </View>

            <View
                style={[styles.menuContainer, { paddingBottom: insets.bottom }]}
            >
                <View style={{ paddingBottom: 10 }}>
                    <TamagotchiTabs
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />
                </View>

                <ScrollView
                    key={activeTab} //damit nur beim aktiven tab gescrollt wird
                    style={styles.contentScrollArea}
                    contentContainerStyle={{ paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    <View style={styles.contentArea}>{renderContent()}</View>
                </ScrollView>

                {/* Speichern-Button */}
                <View style={styles.bottomButtons}>
                    <Pressable
                        style={styles.saveBtn}
                        onPress={
                            plantId
                                ? () => updatePlant()
                                : () => savePlant(false)
                        }
                    >
                        <Icons.save.Lib
                            name="save"
                            size={22}
                            color={colors.background.white}
                        />

                        <Text style={styles.saveBtnText}>
                            {nickName || name || 'Pflanze'} speichern
                        </Text>
                    </Pressable>
                </View>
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

    slider: {
        marginVertical: 2,
        borderRadius: 10,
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
        position: 'relative',
    },
    optionCardActive: {
        borderColor: colors.green.success700,
        backgroundColor: colors.background.white,
    },
    optionCardLocked: {
        backgroundColor: colors.blue.pastelBlue,
        borderColor: colors.blue.greyBlue,
        borderStyle: 'dashed',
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
        height: 50,
    },
    previewImageLarge: {
        width: 100,
        height: 100,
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
        gap: 10,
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
    lockOverlay: {
        position: 'absolute',
        width: 24,
        height: 24,
        top: 6,
        right: 6,
        opacity: 0.8,
    },
    buyButtonSmall: {
        position: 'absolute',
        bottom: -8,
        backgroundColor: colors.background.white,
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.green.success700,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 2,
        width: 50,
    },
    buyButtonTextSmall: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.green.success700,
        textAlign: 'left',
    },
    lockImageOverlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: 0.9, // Leicht transparent, damit man den Hut noch durchschimmern sieht
    },

    amberContainer: {
        position: 'absolute',
        bottom: -68,
        right: -30,
        width: 150,
        height: 150,
        flexDirection: 'row',
        alignItems: 'center',
        transform: [{ translateX: 60 }, { scale: 0.48 }],
    },
});
