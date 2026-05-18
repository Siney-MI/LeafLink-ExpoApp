import {
    addDoc,
    collection,
    getFirestore,
    serverTimestamp,
} from '@react-native-firebase/firestore';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Button,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { uploadImageToCloudinary } from '../../utils/cloudinary';
import { getPlantCareInfo } from '../../utils/gemini-api';
import { identifyPlant } from '../../utils/identify-plant';
import {
    addPlantToKnownPlants,
    checkIfPlantAlreadyExists,
} from '../../utils/known-plants';
import getPerenualWateringInformation from '../../utils/perenual';

export default function AddPlant() {
    // get params from parent component (cameraScreen)
    const params = useLocalSearchParams<{
        uriLeaf: string;
        uriFlower?: string;
    }>();

    // String states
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
    const inputHealth: number = 10;
    const inputLevel: number = 0;
    const [inputLightRequired, setInputLightRequired] = useState<number>(0);

    // Boolean states
    const inputAlive: boolean = true;

    // Helper states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');

    const db = getFirestore();

    async function savePlant() {
        // show loading-indicator
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanzenbilder werden hochgeladen');

        // first upload the images and get the urls to store them in firestore
        const { cloudinaryLeafURL, cloudinaryFlowerURL } = await uploadImages();

        setloadingIndicatorText(
            'Deine Pflanze muss nur noch zum Haushault hinzugefügt werden',
        );

        // Aufruf auf Firestore, um die Pflanze zu speichern
        try {
            await addDoc(collection(db, 'Plants'), {
                Name: inputName,
                Description: inputDescription,
                Alive: inputAlive,
                Created_at: serverTimestamp(),
                Days_until_fertilising: inputDaysUntilFertilising,
                Days_until_repotting: inputDaysUntilRepotting,
                Days_until_watering: inputDaysUntilWatering,
                Health: inputHealth,
                Level: inputLevel,
                Light_required: inputLightRequired,
                Room_position: inputRoomPosition,
                Species: inputSpecies,
                householdId: inputHouseholdId,
                cloudinaryLeafURL: cloudinaryLeafURL,
                cloudinaryFlowerURL: cloudinaryFlowerURL,
            });

            // hide loading-indicator
            setShowLoadingIndicator(false);

            Alert.alert(
                'Plant added',
                'Yay! Your Plant has been added to your household :)',
                [
                    {
                        text: 'Great!',
                        style: 'cancel',
                    },
                ],
            );
            console.log('Plant added: ' + inputName);
        } catch (error) {
            console.log(`Failed to Add plant ${inputName}. \n Error: ${error}`);
        }
    }

    // Funktion kümmert sich um den Upload der Fotos (wenn vorhanden) und gibt die beiden URLs zurück, damit diese in Firestore gespeichert werden können
    async function uploadImages(): Promise<{
        cloudinaryLeafURL: string;
        cloudinaryFlowerURL: string;
    }> {
        // wenn ein Bild von den Blätter gemacht wurde, hochladen
        let cloudinaryLeafURL: string = '';
        let cloudinaryFlowerURL: string = '';

        if (params.uriLeaf) {
            cloudinaryLeafURL = await uploadImageToCloudinary(params.uriLeaf);
        }

        // wenn ein Bild von der Blüte gemacht wurde, hochladen
        if (params.uriFlower) {
            cloudinaryFlowerURL = await uploadImageToCloudinary(
                params.uriFlower,
            );
        }

        return { cloudinaryLeafURL, cloudinaryFlowerURL };
    }

    async function identifyPlantWithAPI() {
        // Loading-Indicator soll angezeigt werden
        setShowLoadingIndicator(true);
        setloadingIndicatorText('Deine Pflanze wird bestimmt');

        // erste API zum erkennen der Pflanze aufrufen
        let identifiedPlantname: string = '';

        try {
            identifiedPlantname = await identifyPlant(
                params.uriLeaf,
                params.uriFlower,
            );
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
        if (identifiedPlantname === '') {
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
            setInputDaysUntilWatering(knownPlantsResult.water_d);
            setInputDaysUntilFertilising(knownPlantsResult.fert_d);
            setInputDaysUntilRepotting(knownPlantsResult.repot_d);
            setInputLightRequired(knownPlantsResult.light_percentage);

            // Loading-Indicator hiden
            setShowLoadingIndicator(false);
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
                } else {
                    // Intervall fürs gießen mit Gemini bestimmen
                    try {
                        const plantCareInfo =
                            await getPlantCareInfo(identifiedPlantname);

                        setInputDaysUntilWatering(plantCareInfo.water_d);
                        setInputDaysUntilFertilising(plantCareInfo.fert_d);
                        setInputDaysUntilRepotting(plantCareInfo.repot_d);
                        setInputLightRequired(plantCareInfo.light_percentage);

                        // füge die Pflanze mit der CareInfo zu knownPlants hinzu
                        await addPlantToKnownPlants(
                            identifiedPlantname,
                            plantCareInfo.water_d,
                            plantCareInfo.fert_d,
                            plantCareInfo.repot_d,
                            plantCareInfo.light_percentage,
                        );

                        // Loading-Indicator hiden
                        setShowLoadingIndicator(false);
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

    return (
        <View>
            {/* Loading-Indicator */}
            <Modal
                transparent={true}
                animationType="fade"
                visible={showLoadingIndicator}
            >
                <APILoadingIndicator text={loadingIndicatorText} />
            </Modal>

            <ScrollView>
                <View style={styles.containerTwoImages}>
                    <Image
                        source={{ uri: params.uriLeaf }}
                        contentFit="contain"
                        style={{ width: 250, aspectRatio: 1 }}
                    ></Image>
                    {params.uriFlower && (
                        <Image
                            source={{ uri: params.uriFlower }}
                            contentFit="contain"
                            style={{ width: 250, aspectRatio: 1 }}
                        ></Image>
                    )}
                </View>

                {/* nur wenn auch ein Bild aufgenommen wurde, kann man die Felder automatisch ausfüllen lassen */}
                {(params.uriLeaf || params.uriFlower) && (
                    // Button, der die APIs aufruft und die Pflanzen erkennt + Felder automatisch ausfüllt
                    <Button
                        title="Identify Plant"
                        onPress={identifyPlantWithAPI}
                    ></Button>
                )}
                <Text style={styles.label}>Name</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Fensterblatt"
                    value={inputName}
                    onChangeText={setInputName}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Needs indirect light"
                    value={inputDescription}
                    onChangeText={setInputDescription}
                />

                <Text style={styles.label}>Species</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Monstera Deliciosa"
                    value={inputSpecies}
                    onChangeText={setInputSpecies}
                />

                <Text style={styles.label}>Room Position</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Living Room North"
                    value={inputRoomPosition}
                    onChangeText={setInputRoomPosition}
                />

                <Text style={styles.label}>Household ID</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="Enter Household ID"
                    value={inputHouseholdId}
                    onChangeText={setInputHouseholdId}
                />

                <Text style={styles.label}>Days until fertilising</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="14"
                    keyboardType="numeric"
                    value={String(inputDaysUntilFertilising)}
                    onChangeText={(text) =>
                        setInputDaysUntilFertilising(Number(text) || 0)
                    }
                />

                <Text style={styles.label}>Days until repotting</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="728"
                    keyboardType="numeric"
                    value={String(inputDaysUntilRepotting)}
                    onChangeText={(text) =>
                        setInputDaysUntilRepotting(Number(text) || 0)
                    }
                />

                <Text style={styles.label}>Days until watering</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="7"
                    keyboardType="numeric"
                    value={String(inputDaysUntilWatering)}
                    onChangeText={(text) =>
                        setInputDaysUntilWatering(Number(text) || 0)
                    }
                />

                <Text style={styles.label}>Light Required (%)</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="65"
                    keyboardType="numeric"
                    value={String(inputLightRequired)}
                    onChangeText={(text) =>
                        setInputLightRequired(Number(text) || 0)
                    }
                />
                <View style={styles.saveButton}>
                    <Button title="Save Plant" onPress={savePlant}></Button>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    textInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 10,
        marginBottom: 15,
        backgroundColor: '#fff',
    },
    containerTwoImages: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
        marginLeft: 2, // Slight indent to align with text inside input
    },
    saveButton: {
        marginBottom: 30,
    },
});
