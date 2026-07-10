import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger,
} from '../../components/ui/select';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { HouseholdService } from '../../services/households/householdService';
import { getPlantCareInfo } from '../../utils/gemini-api';
import { identifyPlant } from '../../utils/identify-plant';
import {
    addPlantToKnownPlants,
    checkIfPlantAlreadyExists,
} from '../../utils/known-plants';
import getPerenualWateringInformation from '../../utils/perenual';

interface AddEditPlantDialogProps {
    uriLeaf?: string;
    uriFlower?: string;
    plantId?: string;
    vaseUrl: string;
    bodyUrl: string;
    eyesUrl: string;
    mouthUrl: string;
    glassesUrl: string;
    hatUrl: string;
    hueAngle: string;
}

type HouseholdIdName = {
    id: string;
    name: string;
};

export default function AddEditPlantDialog({
    uriLeaf,
    uriFlower,
    plantId,
    vaseUrl,
    bodyUrl,
    eyesUrl,
    mouthUrl,
    glassesUrl,
    hatUrl,
    hueAngle,
}: AddEditPlantDialogProps) {
    const insets = useSafeAreaInsets();

    // String states
    const [inputNickName, setInputNickName] = useState<string>('');
    const [inputName, setInputName] = useState<string>('');
    const [inputDescription, setInputDescription] = useState<string>('');
    const [inputRoomPosition, setInputRoomPosition] = useState<string>('');
    const [inputSpecies, setInputSpecies] = useState<string>('');
    const [inputHouseholdId, setInputHouseholdId] = useState<string>('');

    // Numeric states (int64 and double)
    const [inputDaysUntilFertilising, setInputDaysUntilFertilising] =
        useState<number>(0);
    const [inputDaysUntilRepotting, setInputDaysUntilRepotting] =
        useState<number>(0);
    const [inputDaysUntilWatering, setInputDaysUntilWatering] =
        useState<number>(0);
    const [inputLightRequired, setInputLightRequired] = useState<number>(0);

    // Helper states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');
    const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);
    const [validationErrors, setValidationErrors] = useState<{
        nickName?: boolean;
        watering?: boolean;
        fertilising?: boolean;
        repotting?: boolean;
        householdId?: boolean;
    }>({});

    // Array / List states
    const [userHouseholdIDs, setUserHouseHoldIDs] = useState<string[]>();
    const [userHouseholdIdAndNames, setUserHouseHoldIdAndNames] =
        useState<HouseholdIdName[]>();

    // läd automisch die HouseholdIDs (currentHouseholdID und userHouseholdsID) beim aufrufen der Seite
    useEffect(() => {
        const init = async () => {
            console.log('In AddPlant');
            await loadHouseHoldIDs();

            // Wenn es eine plantId in den Params gibt, ist die Seite im "bearbeitungs-Modus". Dann soll also auch die Pflanze geladen werden.
            if (plantId) {
                await loadExistingPlant();
            }
        };

        init();

        return () => console.log('AddPlant unmounted');
    }, []);

    // Läd die Pflanze anhand von plantId, wenn die Pflanze bearbeitet werden soll
    async function loadExistingPlant() {
        const db = getFirestore();

        if (!plantId) {
            return;
        }

        const docRef = doc(db, 'Plants', plantId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            setInputNickName(data.NickName ?? data.nickName ?? '');
            setInputName(data.Name ?? data.name ?? '');
            setInputDescription(data.Description ?? data.description ?? '');
            setInputSpecies(data.Species ?? data.species ?? '');
            setInputRoomPosition(data.Room_position ?? data.roomPosition ?? '');

            setInputHouseholdId(data.householdId ?? '');

            setInputDaysUntilWatering(data.Days_until_watering ?? 0);
            setInputDaysUntilFertilising(data.Days_until_fertilising ?? 0);
            setInputDaysUntilRepotting(data.Days_until_repotting ?? 0);
        } else {
            // docSnap.data() will be undefined in this case
            console.log('No such document!');
        }
    }

    // Setzt die inputHouseHoldID auf den Current Household und die houseHoldIDs auf die userHouseholds
    async function loadHouseHoldIDs() {
        // Setzt die inputHouseHoldID auf currentHousehold
        const currentHouseholdId =
            await HouseholdService.getCurrentHouseholdId();
        if (currentHouseholdId) {
            console.log(`currentHouseholdId: ${currentHouseholdId}`);
            setInputHouseholdId(currentHouseholdId);
        }
        // TODO else-Statement hinzufügen

        // setzt die houseHoldIDs auf die userHouseholds
        const userHouseholdIDsString =
            await AsyncStorage.getItem('@userHouseholds');
        if (userHouseholdIDsString) {
            try {
                let parsed = JSON.parse(userHouseholdIDsString);
                let userHouseholdIDsArray: string[] = [];
                if (Array.isArray(parsed)) {
                    if (parsed.length > 0 && typeof parsed[0] === 'object') {
                        userHouseholdIDsArray = parsed.map((h: any) => h.id);
                    } else {
                        userHouseholdIDsArray = parsed;
                    }
                }
                setUserHouseHoldIDs(userHouseholdIDsArray);

                // Laden des Haushaltnamen --> bisher nur online möglich
                loadHouseHoldNamesFromFirestore(userHouseholdIDsArray);
            } catch {
                // Not JSON array
            }
        }
    }

    async function loadHouseHoldNamesFromFirestore(
        userHouseholdIDsArray: string[],
    ) {
        const db = getFirestore();
        const householfRef = collection(db, 'houses');

        const householdIdAndNames: HouseholdIdName[] = await Promise.all(
            userHouseholdIDsArray.map(async (id) => {
                const q = query(householfRef, where('household_id', '==', id));

                const result = await getDocs(q);

                return {
                    id,
                    name: result.docs[0]?.data()?.household_name ?? 'Unknown',
                };
            }),
        );

        setUserHouseHoldIdAndNames(householdIdAndNames);
    }

    function handleHouseholdChange(value: string) {
        setInputHouseholdId(value);
        if (validationErrors.householdId) {
            setValidationErrors((prev) => ({ ...prev, householdId: false }));
        }
    }

    const handleSave = () => {
        const isIntervalsAllZero =
            inputDaysUntilWatering === 0 &&
            inputDaysUntilFertilising === 0 &&
            inputDaysUntilRepotting === 0;

        const errors = {
            nickName: !inputNickName.trim(),
            watering: isIntervalsAllZero,
            fertilising: isIntervalsAllZero,
            repotting: isIntervalsAllZero,
            householdId: !inputHouseholdId.trim(),
        };

        setValidationErrors(errors);

        const hasErrors = Object.values(errors).some((err) => err);
        if (hasErrors) {
            Alert.alert('Fehler', 'Bitte fülle alle Pflichtfelder aus.');
            return;
        }

        if (plantId) {
            router.push({
                pathname: '/plants/editTamagotchi',
                params: {
                    nickName: inputNickName,
                    name: inputName,
                    description: inputDescription,
                    species: inputSpecies,
                    roomPosition: inputRoomPosition,
                    householdId: inputHouseholdId,
                    waterDays: inputDaysUntilWatering,
                    fertDays: inputDaysUntilFertilising,
                    repotDays: inputDaysUntilRepotting,
                    lightReq: inputLightRequired,
                    plantId: plantId ? plantId : undefined,
                    vaseUrl: vaseUrl,
                    bodyUrl: bodyUrl,
                    eyesUrl: eyesUrl,
                    mouthUrl: mouthUrl,
                    glassesUrl: glassesUrl,
                    hatUrl: hatUrl,
                    hueAngle: hueAngle,
                },
            });
        } else {
            router.push({
                pathname: '/camera/customizeTamagotchi',
                params: {
                    uriLeaf: uriLeaf || '',
                    uriFlower: uriFlower || '',
                    nickName: inputNickName,
                    name: inputName,
                    description: inputDescription,
                    species: inputSpecies,
                    roomPosition: inputRoomPosition,
                    householdId: inputHouseholdId,
                    waterDays: inputDaysUntilWatering,
                    fertDays: inputDaysUntilFertilising,
                    repotDays: inputDaysUntilRepotting,
                    lightReq: inputLightRequired,
                },
            });
        }
    };

    function triggerSuccessToast() {
        setShowSuccessToast(true);

        setTimeout(() => {
            setShowSuccessToast(false);
        }, 2000);
    }

    async function identifyPlantWithAPI() {
        // Loading-Indicator soll angezeigt werden
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanze wird bestimmt');

        // erste API zum erkennen der Pflanze aufrufen
        let identifiedPlantname: string = '';

        try {
            if (!uriLeaf) {
                return;
            }
            identifiedPlantname = await identifyPlant(uriLeaf, uriFlower);
        } catch (error) {
            console.log(`Error while identifying the Plant: ${error}`);
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Beim identifizieren deiner Pflanze ist leider etwas schiefgelaufen :/',
                [
                    {
                        text: 'Okay',
                        style: 'cancel',
                    },
                ],
            );
        }

        // Wenn keine Pflanze erkannt wurde, bricht die Methode ab
        if (identifiedPlantname === '' || !identifiedPlantname) {
            setShowLoadingIndicator(false);
            Alert.alert(
                'Fehler',
                'Deine Pflanze konnte leider nicht bestimmt werden',
                [
                    {
                        text: 'ok',
                        style: 'cancel',
                    },
                ],
            );
            return;
        }
        // Den Namen im InputField ändern
        setInputSpecies(identifiedPlantname);

        // Text vom Loading-Indicator ändern
        setloadingIndicatorText('Felder zur Pflege werden bestimmt');

        // In knownPlants schauen, ob es die Pflanze schon gibt, sonst er der API aufruf
        const knownPlantsResult =
            await checkIfPlantAlreadyExists(identifiedPlantname);
        if (knownPlantsResult) {
            // wenn ein Ergbnis gefunden wurde, soll das genommen werden
            setInputName(knownPlantsResult.colloquial_german_name);
            setInputDaysUntilWatering(knownPlantsResult.water_d);
            setInputDaysUntilFertilising(knownPlantsResult.fert_d);
            setInputDaysUntilRepotting(knownPlantsResult.repot_d);
            setInputLightRequired(knownPlantsResult.light_percentage);

            // Loading-Indicator hiden
            setShowLoadingIndicator(false);
            triggerSuccessToast();
        } else {
            // wenn kein Ergebnis gefunden wurde, soll die API genutzt werden

            // Intervall fürs gießen mit Perenual bestimmen
            try {
                const daysUntilWateringPerenual =
                    await getPerenualWateringInformation(identifiedPlantname);
                // Wenn die API ein Ergebnis gefunden hat, soll diese returned werden, sonst soll Gemini aufgerufen werden
                if (daysUntilWateringPerenual !== '') {
                    setInputDaysUntilWatering(
                        Number(daysUntilWateringPerenual),
                    );
                    setShowLoadingIndicator(false);
                    triggerSuccessToast();
                } else {
                    // Intervall fürs gießen mit Gemini bestimmen
                    try {
                        const plantCareInfo =
                            await getPlantCareInfo(identifiedPlantname);

                        console.log(`Hier! Info: ${plantCareInfo}`);

                        setInputName(plantCareInfo.colloquial_german_name);
                        setInputDaysUntilWatering(plantCareInfo.water_d);
                        setInputDaysUntilFertilising(plantCareInfo.fert_d);
                        setInputDaysUntilRepotting(plantCareInfo.repot_d);
                        setInputLightRequired(plantCareInfo.light_percentage);

                        // füge die Pflanze mit der CareInfo zu knownPlants hinzu
                        await addPlantToKnownPlants(
                            plantCareInfo.colloquial_german_name,
                            plantCareInfo.common_species_information,
                            plantCareInfo.care_level,
                            identifiedPlantname,
                            plantCareInfo.water_d,
                            plantCareInfo.fert_d,
                            plantCareInfo.repot_d,
                            plantCareInfo.light_percentage,
                            plantCareInfo.room_position,
                            plantCareInfo.soil_type,
                            plantCareInfo.humidity_level,
                        );

                        // Loading-Indicator hiden
                        setShowLoadingIndicator(false);
                        triggerSuccessToast();
                    } catch (error) {
                        throw new Error(
                            `Probably errror while assigning AI-Answer to the states: ${error}`,
                        );
                    }
                }
            } catch (error) {
                throw new Error(
                    `Error while determine days until watering: ${error}`,
                );
            }
        }
    }

    function inputStyle(value: string | number | undefined) {
        const isEmpty =
            typeof value === 'number'
                ? value === 0
                : (value ?? '').trim() === '';
        return {
            fontStyle: isEmpty ? 'italic' : ('normal' as 'italic' | 'normal'),
            color: isEmpty ? colors.text.secondary : colors.text.main,
            fontSize: isEmpty ? 13 : 14,
        };
    }

    return (
        <View style={styles.mainContainer}>
            {/* Loading-Indicator */}
            <Modal
                transparent={true}
                animationType="fade"
                visible={showLoadingIndicator}
            >
                <APILoadingIndicator text={loadingIndicatorText} />
            </Modal>

            <ScrollView
                contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
            >
                <View style={styles.imageHeader}>
                    {uriLeaf ? (
                        <>
                            <Image
                                source={{ uri: uriLeaf }}
                                contentFit="cover"
                                style={styles.image}
                            />
                            {uriFlower && (
                                <Image
                                    source={{ uri: uriFlower }}
                                    contentFit="cover"
                                    style={styles.image}
                                />
                            )}
                        </>
                    ) : (
                        <View style={styles.placeholderContainer}>
                            <Icons.fullFlower.Lib
                                name={Icons.fullFlower.name}
                                size={60}
                                color={colors.green.success700}
                            />
                        </View>
                    )}
                </View>

                {/* nur wenn auch ein Bild aufgenommen wurde, kann man die Felder automatisch ausfüllen lassen */}
                {(uriLeaf || uriFlower) && (
                    // Button, der die APIs aufruft und die Pflanzen erkennt + Felder automatisch ausfüllt
                    <Pressable
                        style={styles.identifyBtn}
                        onPress={identifyPlantWithAPI}
                    >
                        <Icons.sparkles.Lib
                            name="sparkles"
                            size={20}
                            color={colors.background.white}
                        />
                        <Text style={styles.identifyBtnText}>
                            Pflanze automatisch bestimmen
                        </Text>
                    </Pressable>
                )}

                <View style={styles.formContainer}>
                    <Text style={styles.sectionTitle}>Pflanzen Details</Text>
                    <Text style={styles.labelItalic}>
                        Alle Felder mit einem "*" sind Pflichtfelder.
                    </Text>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Spitzname *</Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputNickName),
                                validationErrors.nickName &&
                                    styles.textInputError,
                            ]}
                            placeholder="z.B. Pflanzi"
                            placeholderTextColor={
                                validationErrors.nickName
                                    ? colors.error.red
                                    : '#9ca3af'
                            }
                            value={inputNickName}
                            onChangeText={(text) => {
                                setInputNickName(text);
                                if (validationErrors.nickName) {
                                    setValidationErrors((prev) => ({
                                        ...prev,
                                        nickName: false,
                                    }));
                                }
                            }}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={[styles.textInput, inputStyle(inputName)]}
                            placeholder="z.B. Fensterblatt"
                            value={inputName}
                            onChangeText={setInputName}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Spezies</Text>
                        <TextInput
                            style={[styles.textInput, inputStyle(inputSpecies)]}
                            placeholder="z.B. Monstera Deliciosa"
                            value={inputSpecies}
                            onChangeText={setInputSpecies}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Beschreibung</Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputDescription),
                            ]}
                            placeholder="z.B. braucht indirektes Licht"
                            value={inputDescription}
                            onChangeText={setInputDescription}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>
                            Tage bis zum nächsten Gießen *
                        </Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputDaysUntilWatering),
                                validationErrors.watering &&
                                    styles.textInputError,
                            ]}
                            placeholder="7"
                            placeholderTextColor={
                                validationErrors.watering
                                    ? colors.error.red
                                    : '#9ca3af'
                            }
                            keyboardType="numeric"
                            value={String(inputDaysUntilWatering)}
                            onChangeText={(text) => {
                                const val = Number(text) || 0;
                                setInputDaysUntilWatering(val);
                                if (
                                    validationErrors.watering ||
                                    validationErrors.fertilising ||
                                    validationErrors.repotting
                                ) {
                                    setValidationErrors((prev) => ({
                                        ...prev,
                                        watering: false,
                                        fertilising: false,
                                        repotting: false,
                                    }));
                                }
                            }}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>
                            Tage bis zum nächsten Düngen *
                        </Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputDaysUntilFertilising),
                                validationErrors.fertilising &&
                                    styles.textInputError,
                            ]}
                            placeholder="14"
                            placeholderTextColor={
                                validationErrors.fertilising
                                    ? colors.error.red
                                    : '#9ca3af'
                            }
                            keyboardType="numeric"
                            value={String(inputDaysUntilFertilising)}
                            onChangeText={(text) => {
                                const val = Number(text) || 0;
                                setInputDaysUntilFertilising(val);
                                if (
                                    validationErrors.watering ||
                                    validationErrors.fertilising ||
                                    validationErrors.repotting
                                ) {
                                    setValidationErrors((prev) => ({
                                        ...prev,
                                        watering: false,
                                        fertilising: false,
                                        repotting: false,
                                    }));
                                }
                            }}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>
                            Tage bis zum nächsten Umtopfen *
                        </Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputDaysUntilRepotting),
                                validationErrors.repotting &&
                                    styles.textInputError,
                            ]}
                            placeholder="728"
                            placeholderTextColor={
                                validationErrors.repotting
                                    ? colors.error.red
                                    : '#9ca3af'
                            }
                            keyboardType="numeric"
                            value={String(inputDaysUntilRepotting)}
                            onChangeText={(text) => {
                                const val = Number(text) || 0;
                                setInputDaysUntilRepotting(val);
                                if (
                                    validationErrors.watering ||
                                    validationErrors.fertilising ||
                                    validationErrors.repotting
                                ) {
                                    setValidationErrors((prev) => ({
                                        ...prev,
                                        watering: false,
                                        fertilising: false,
                                        repotting: false,
                                    }));
                                }
                            }}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Raum Position</Text>
                        <TextInput
                            style={[
                                styles.textInput,
                                inputStyle(inputRoomPosition),
                            ]}
                            placeholder="z.B. Wohnzimmer"
                            value={inputRoomPosition}
                            onChangeText={setInputRoomPosition}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Haushalt ID *</Text>
                        {/* <TextInput
                            style={styles.textInput}
                            placeholder="Gib die Haushalts ID ein"
                            value={inputHouseholdId}
                            onChangeText={setInputHouseholdId}
                        /> */}
                        {userHouseholdIdAndNames &&
                            userHouseholdIdAndNames?.length > 0 && (
                                <Select
                                    selectedLabel={
                                        userHouseholdIdAndNames.find(
                                            (h) => h.id === inputHouseholdId,
                                        )?.name ??
                                        userHouseholdIdAndNames[0].name
                                    }
                                    selectedValue={
                                        inputHouseholdId ||
                                        userHouseholdIdAndNames[0].id
                                    }
                                    onValueChange={handleHouseholdChange}
                                    isInvalid={validationErrors.householdId}
                                >
                                    <SelectTrigger>
                                        <SelectInput />
                                        {/* <SelectIcon as={} /> */}
                                    </SelectTrigger>
                                    <SelectPortal>
                                        <SelectBackdrop />
                                        <SelectContent
                                            style={[
                                                styles.selectContent,
                                                {
                                                    paddingBottom:
                                                        insets.bottom + 20,
                                                },
                                            ]}
                                        >
                                            <SelectDragIndicatorWrapper>
                                                <SelectDragIndicator />
                                            </SelectDragIndicatorWrapper>
                                            {userHouseholdIdAndNames &&
                                            userHouseholdIDs
                                                ? userHouseholdIdAndNames?.map(
                                                      (idAndName) => (
                                                          <SelectItem
                                                              key={idAndName.id}
                                                              label={
                                                                  idAndName.name
                                                              }
                                                              value={
                                                                  idAndName.id
                                                              }
                                                              style={
                                                                  styles.selectItem
                                                              }
                                                          />
                                                      ),
                                                  )
                                                : userHouseholdIDs?.map(
                                                      (userHouseholdID) => (
                                                          <>
                                                              <SelectItem
                                                                  key={
                                                                      userHouseholdID
                                                                  }
                                                                  label={
                                                                      userHouseholdID
                                                                  }
                                                                  value={
                                                                      userHouseholdID
                                                                  }
                                                                  style={
                                                                      styles.selectItem
                                                                  }
                                                              />
                                                          </>
                                                      ),
                                                  )}
                                        </SelectContent>
                                    </SelectPortal>
                                </Select>
                            )}
                    </View>
                </View>

                {/* Wenn es eine PlantId (Edit-Modus) gibt, muss der "weiter-Button" zu plants/editTamagotchi routen */}
                <View style={styles.bottomButtons}>
                    {plantId ? (
                        <Link
                            href={{
                                pathname: '/plants/editTamagotchi',
                                params: {
                                    // uriLeaf: uriLeaf,
                                    // uriFlower: uriFlower,
                                    nickName: inputNickName
                                        ? inputNickName
                                        : '',
                                    name: inputName,
                                    description: inputDescription,
                                    species: inputSpecies,
                                    roomPosition: inputRoomPosition,
                                    householdId: inputHouseholdId,
                                    waterDays: inputDaysUntilWatering,
                                    fertDays: inputDaysUntilFertilising,
                                    repotDays: inputDaysUntilRepotting,
                                    lightReq: inputLightRequired,
                                    plantId: plantId ? plantId : undefined,
                                    vaseUrl: vaseUrl,
                                    bodyUrl: bodyUrl,
                                    eyesUrl: eyesUrl,
                                    mouthUrl: mouthUrl,
                                    glassesUrl: glassesUrl,
                                    hatUrl: hatUrl,
                                    hueAngle: hueAngle,
                                },
                            }}
                        >
                            <Pressable
                                style={styles.saveBtn}
                                onPress={handleSave}
                            >
                                <Text style={styles.saveBtnText}>
                                    {inputNickName
                                        ? inputNickName
                                        : 'Deine Pflanze'}{' '}
                                    bearbeiten ➔
                                </Text>
                            </Pressable>
                        </Link>
                    ) : (
                        <Link
                            href={{
                                pathname: '/camera/customizeTamagotchi',
                                params: {
                                    uriLeaf: uriLeaf,
                                    uriFlower: uriFlower,
                                    nickName: inputNickName,
                                    name: inputName,
                                    description: inputDescription,
                                    species: inputSpecies,
                                    roomPosition: inputRoomPosition,
                                    householdId: inputHouseholdId,
                                    waterDays: inputDaysUntilWatering,
                                    fertDays: inputDaysUntilFertilising,
                                    repotDays: inputDaysUntilRepotting,
                                    lightReq: inputLightRequired,
                                    // plantId: plantId ? plantId : undefined,  // brauchen wir, wenn wir das Bearbeiten von Pflanzen implementieren
                                },
                            }}
                        >
                            <Pressable
                                style={styles.saveBtn}
                                onPress={handleSave}
                            >
                                <Text style={styles.saveBtnText}>
                                    {plantId
                                        ? 'Leafling bearbeiten ➔'
                                        : 'Weiter zur Gestaltung ➔'}
                                </Text>
                            </Pressable>
                        </Link>
                    )}
                </View>
            </ScrollView>

            {showSuccessToast && (
                <View style={styles.toastContainer} pointerEvents="none">
                    <View style={styles.toastContent}>
                        <Text style={styles.toastText}>
                            Erfolgreich ausgefüllt
                        </Text>
                        <Icons.check.Lib
                            name="checkmark-circle-outline"
                            size={55}
                            color={colors.background.white}
                        />
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: colors.background.white,
    },
    scrollContent: {
        paddingBottom: 40,
    },

    imageHeader: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 15,
        padding: 20,
        backgroundColor: colors.background.white,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        elevation: 4,
        shadowColor: colors.black.black,
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    image: {
        width: 160,
        height: 160,
        borderRadius: 10,
        backgroundColor: colors.background.background,
    },
    placeholderContainer: {
        width: 150,
        height: 150,
        borderRadius: 15,
        backgroundColor: colors.background.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.green.detailA,
        borderStyle: 'dashed',
    },

    identifyBtn: {
        flexDirection: 'row',
        backgroundColor: colors.green.success700,
        marginHorizontal: 25,
        padding: 15,
        marginTop: 10,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        elevation: 5,
    },
    identifyBtnText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    formContainer: {
        padding: 25,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.green.success700,
        marginBottom: 10,
    },
    inputWrapper: {
        marginBottom: 15,
        flex: 1,
    },
    label: {
        fontSize: 11,
        fontWeight: '600',
        color: colors.text.main,
        marginBottom: 4,
        marginLeft: 4,
        textTransform: 'uppercase',
    },
    labelItalic: {
        fontSize: 11,
        color: colors.error.red,
        marginTop: 0,
        marginBottom: 15,
        fontStyle: 'italic',
        lineHeight: 18,
    },
    textInput: {
        backgroundColor: colors.background.white,
        borderWidth: 1,
        borderColor: colors.green.detailA,
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    textInputError: {
        borderColor: colors.error.red,
    },
    selectContent: {
        width: '100%',
    },
    selectItem: {
        width: '100%',
        borderStyle: 'solid',
        borderBottomWidth: 1,
    },
    row: {
        flexDirection: 'row',
        gap: 15,
    },
    bottomButtons: {
        gap: 10,
        marginTop: 10,
        paddingHorizontal: 25,
    },
    saveBtn: {
        backgroundColor: colors.green.success700,
        padding: 18,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        width: '100%',
    },
    saveBtnText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    toastContainer: {
        position: 'absolute',
        top: '50%',
        left: 0,
        right: 0,
        alignItems: 'center',
        elevation: 10,
    },
    toastContent: {
        flexDirection: 'row',
        backgroundColor: colors.green.success300,
        paddingVertical: 18,
        paddingHorizontal: 35,
        borderRadius: 20,
        alignItems: 'center',
        gap: 12,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    toastText: {
        color: colors.background.white,
        fontWeight: 'bold',
        fontSize: 18,
    },
});
