
import { addDoc, collection, getFirestore, serverTimestamp } from "@react-native-firebase/firestore";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";




export default function AddPlant() {
    // get params from parent component (cameraScreen)
    const params = useLocalSearchParams<{ uri: string }>();

    // String states
    const [inputName, setInputName] = useState<string>("");
    const [inputDescription, setInputDescription] = useState<string>("");
    const [inputRoomPosition, setInputRoomPosition] = useState<string>("");
    const [inputSpecies, setInputSpecies] = useState<string>("");
    const [inputHouseholdId, setInputHouseholdId] = useState<string>("");

    // Numeric states (int64 and double)
    const [inputDaysUntilFertilising, setInputDaysUntilFertilising] = useState<number>(0);
    const [inputDaysUntilRepotting, setInputDaysUntilRepotting] = useState<number>(0);
    const [inputDaysUntilWatering, setInputDaysUntilWatering] = useState<number>(0);
    const [inputHealth, setInputHealth] = useState<number>(0);
    const [inputLevel, setInputLevel] = useState<number>(0);
    const [inputLightRequired, setInputLightRequired] = useState<number>(0);

    // Boolean state
    const [inputAlive, setInputAlive] = useState<boolean>(true);

    const db = getFirestore();

    async function savePlant() {
        try {
            await addDoc(collection(db, "Plants"), {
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
            });
            console.log("Plant added: " + inputName)
        } catch (error) {
            console.log(`Failed to Add plant ${inputName}. \n Error: ${error}`)
        }
    }

    return (
        <View>
            <Text>Hier Plant hinzufügen</Text>
            <Image
                source={{ uri: params.uri }}
                contentFit="contain"
                style={{ width: 300, aspectRatio: 1 }}></Image>
            <TextInput
                style={styles.textInput}
                placeholder="Name"
                value={inputName}
                onChangeText={setInputName} />
            <Button title="Save Plant" onPress={savePlant}></Button>
        </View>

    )
}

const styles = StyleSheet.create({
    textInput: {
        borderWidth: 1,
        borderColor: '#171717'
    }
});