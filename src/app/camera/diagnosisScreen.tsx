import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { APILoadingIndicator } from '../../components/ownComponents/camera/apiLoadingIndicator';
import { Heading } from '../../components/ui/heading';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons';
import { KnownDisease } from '../../database/types/KnownDisease';
import { Plant } from '../../database/types/Plants';
import { KnownDiseaseService } from '../../services/disease/knownDiseaseService';
import { PlantService } from '../../services/plants/plantService';
import { identifyDisease } from "../../utils/identify-disease";
import { HouseholdService } from '../../services/households/householdService';




export default function DiagnosisScreen() {

    const params = useLocalSearchParams<{ uriLeaf: string; selectedPlantId?: string }>();

    const [diseaseName, setDiseaseName] = useState<string>('');
    const [knownDisease, setknownDisease] = useState<KnownDisease | null>(null);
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
            //const currentHouseholdId = await AsyncStorage.getItem('@currentHousehold'); // muss durch Zeile darüber ausgetauscht werden
            if (currentHouseholdId) {
                const result =
                    await PlantService.getPlantsForHousehold(
                        currentHouseholdId,
                    );
                setAllPlants(result);

                // Setzt selectedPlant auf die Pflanze, von der man aus PlantDetails kommt
                result.forEach(plant => {
                    if(plant.id === params.selectedPlantId) {
                        setSelectedPlant(plant);
                    }
                });
            }
        };

        loadData();
    }, [params]);

    async function identifyDiseaseWithAPI() {
        if (!params.uriLeaf) {
            return;
        }

        setloadingIndicatorText('Die Krankheit der Pflanze wird bestimmt...');
        setShowLoadingIndicator(true);

        // Krankheit durch API bestimmen lassen
        const diseaseResult = await identifyDisease(params.uriLeaf);

        // In KnownDisease schauen, ob es die Krankheit schon gibt
        const diseaseExist: boolean =
            await KnownDiseaseService.checkIfKnownDiseaseExists(diseaseResult);

        // Wenn die Disease noch nicht in KnownDisease ist, müssen die Informationen erstellt werden und in der Collection gespeichert werden.
        if (!diseaseExist) {
            try {
                await KnownDiseaseService.createKnownDisease(diseaseResult);
            } catch (error) {
                console.error(
                    `${diseaseResult} could not be added to KnwonDisease: ${error}`,
                );
            }
        }

        const knownDiseaseResult =
            await KnownDiseaseService.getKnownDiseaseByName(diseaseResult);
        if (knownDiseaseResult) {
            setknownDisease(knownDiseaseResult);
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

        await PlantService.updatePlant(selectedPlant?.id, {
            disease: diseaseName,
        });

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
            <Pressable
                onPress={identifyDiseaseWithAPI}
                style={styles.identifyBtn}
            >
                <Text>Identify Disease</Text>
            </Pressable>

            {/* Liste an Pflanzen im Haushalt */}
            <FlatList
                style={{ flex: 1, gap: 20 }}
                //contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
                data={allPlants}
                keyExtractor={(plant) => plant.id}
                ListHeaderComponent={
                    <>
                        {/* Informationen über die Krankheit */}
                        {knownDisease && (
                            <View style={styles.speciesInfoContainer}>
                                <Heading style={styles.speciesHeading}>
                                    {knownDisease.diseaseName} (
                                    {knownDisease.colloquial_german_name})
                                </Heading>
                                <Text style={styles.speciesDescription}>
                                    {knownDisease.common_disease_information}
                                </Text>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Symptome
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.symptoms}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Grund / Entstehung
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.cause}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Natürliche Behandlung
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.organic_treatment}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Chemische Behandlung
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.chemical_treatment}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Ausbreitungsrisiko
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.spread_risk}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>
                                        Prävention
                                    </Text>
                                    <Text style={styles.infoValue}>
                                        {knownDisease.prevention}
                                    </Text>
                                </View>
                            </View>
                        )}
                    </>
                }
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
                ListEmptyComponent={<Text>Keine Pflanze gefunden </Text>}
            />

            {/* Speichern-Button */}
            <View style={styles.bottomButtons}>
                <Pressable style={styles.saveBtn} onPress={() => updatePlant()}>
                    <Icons.save.Lib
                        name="save"
                        size={22}
                        color={colors.background.white}
                    />

                    <Text style={styles.saveBtnText}>
                        {selectedPlant
                            ? selectedPlant.nickName ||
                              selectedPlant.Name ||
                              'Pflanze'
                            : 'Pflanze'}{' '}
                        speichern
                    </Text>
                </Pressable>
            </View>
        </View>
    );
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

    // Infos über Krankheit

    speciesInfoContainer: {
        backgroundColor: colors.background.white,
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        shadowColor: colors.black.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 2,
    },
    speciesHeading: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
        marginBottom: 8,
    },
    speciesDescription: {
        fontSize: 14,
        color: colors.text.secondary,
        lineHeight: 20,
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#F2F4F5',
    },
    infoLabel: {
        fontSize: 12,
        color: colors.text.secondary,
        fontWeight: '500',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 13,
        color: colors.text.main,
        fontWeight: '600',
        lineHeight: 19,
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
});
