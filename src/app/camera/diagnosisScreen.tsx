import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { APILoadingIndicator } from "../../components/ownComponents/camera/apiLoadingIndicator";
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { Plant } from '../../database/types/Plants';
import { KnownDiseaseService } from '../../services/disease/knownDiseaseService';
import { PlantService } from '../../services/plants/plantService';
import { identifyDisease } from "../../utils/identify-disease";
import { HouseholdService } from '../../services/households/householdService';




export default function DiagnosisScreen() {

    const params = useLocalSearchParams<{ uriLeaf: string; }>();

    const [diseaseName, setDiseaseName] = useState<string>('');
    const [allPlants, setAllPlants] = useState<Plant[]>();
    const [selectedPlant, setSelectedPlant] = useState<Plant>();

    // Helper states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');
    const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);

    useEffect(() => {
        const loadData = async () => {
            const currentHouseholdId = await HouseholdService.getCurrentHouseholdId();
            if (currentHouseholdId) {
                const result = await PlantService.getPlantsForHousehold(currentHouseholdId);
                setAllPlants(result);
            }
        };

        loadData()
    }, [params]);

    async function identifyDiseaseWithAPI() {
        if (!params.uriLeaf) {
            return;
        }

        setloadingIndicatorText('Die Krankheit der Pflanze wird bestimmt...')
        setShowLoadingIndicator(true);

        // Krankheit durch API bestimmen lassen
        const diseaseResult = await identifyDisease(params.uriLeaf);

        // In KnownDisease schauen, ob es die Krankheit schon gibt
        const diseaseExist: boolean = await KnownDiseaseService.checkIfKnownDiseaseExists(diseaseResult);

        // Wenn die Disease noch nicht in KnownDisease ist, müssen die Informationen erstellt werden und in der Collection gespeichert werden.
        if (!diseaseExist) {
            try {
                await KnownDiseaseService.createKnownDisease(diseaseResult);

            } catch (error) {
                console.error(`${diseaseResult} could not be added to KnwonDisease: ${error}`)
            }
        }

        setDiseaseName(diseaseResult);
        setShowLoadingIndicator(false);
    }

    // Updatet die selectedPlant
    async function updatePlant() {
        setloadingIndicatorText('Krankheit wird eingetragen.');
        setShowLoadingIndicator(true);

        if (!selectedPlant) {
            return;
        }

        await PlantService.updatePlant(selectedPlant?.id, { disease: diseaseName });

        setShowLoadingIndicator(false);
        router.dismissAll();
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

            <Text>Diagnose: </Text>
            <Image
                source={params.uriLeaf}
                contentFit="cover"
                style={styles.imageContainer}
            />
            <Pressable onPress={identifyDiseaseWithAPI} style={styles.identifyBtn} >
                <Text>Identify Disease</Text>
            </Pressable>
            <Text>Result {diseaseName}</Text>

            {/* Liste an Pflanzen im Haushalt */}
            <ScrollView>
                <FlatList
                    style={{ flex: 1, gap: 20 }}
                    //contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
                    data={allPlants}
                    keyExtractor={(plant) => plant.id}
                    renderItem={({ item }) => (
                        <>
                            {/* <PlantListEntry plant={item} /> */}
                            <TouchableOpacity
                                onPress={() => setSelectedPlant(item)}
                                style={[
                                    styles.listEntry,
                                    selectedPlant?.id === item.id &&
                                    styles.selectedPlantCard,
                                ]}
                            >
                                <View style={styles.plantRow}>
                                    <Text style={styles.plantName}>
                                        {item.nickName || item.nickName}
                                    </Text>
                                    {selectedPlant?.id === item.id}
                                </View>
                            </TouchableOpacity>
                        </>
                    )}
                    ListEmptyComponent={
                        <Text>Keine Pflanze gefunden </Text>
                    }
                />
            </ScrollView>

            {/* Speichern-Button */}
            <View style={styles.bottomButtons}>
                <Pressable style={styles.saveBtn} onPress={() => updatePlant()}>
                    <Icons.save.Lib
                        name="save"
                        size={22}
                        color={colors.background.white}
                    />

                    <Text style={styles.saveBtnText}>{selectedPlant ? selectedPlant.nickName || selectedPlant.Name || 'Pflanze' : 'Pflanze'} speichern</Text>
                </Pressable>
            </View>
        </View>
    )


}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: colors.background.white,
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

    imageContainer: {
        width: 140,
        height: 180,
        borderRadius: 20,
        backgroundColor: colors.background.background,
    },

    listImage: {
        height: 45,
        width: 45,
    },

    // Pflanzen-Liste
    listEntry: {
        backgroundColor: colors.background.white,
        padding: 16,
        borderRadius: 8,
        marginVertical: 4,
        borderWidth: 1,
        borderColor: colors.text.blueGray,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    selectedPlantCard: {
        backgroundColor: colors.background.background,
        borderColor: colors.green.success300,
    },
    plantRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    plantName: {
        fontSize: 16,
        color: colors.text.main,
    },

    // Speichern Button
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
})