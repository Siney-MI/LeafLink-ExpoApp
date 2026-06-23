import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { APILoadingIndicator } from "../../components/ownComponents/camera/apiLoadingIndicator";
import { colors } from '../../constants/colors';
import { identifyDisease } from "../../utils/identify-disease";




export default function DiagnosisScreen() {

    const params = useLocalSearchParams<{ uriLeaf: string; }>();

    const [diseaseName, setDiseaseName] = useState<string>('');

    // Helper states
    const [showLoadingIndicator, setShowLoadingIndicator] =
        useState<boolean>(false);
    const [loadingIndicatorText, setloadingIndicatorText] =
        useState<string>('');
    const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);

    useEffect(() => {
        console.log("UseEffect!");
    }, [params]);

    async function identifyDiseaseWithAPI() {
        if (!params.uriLeaf) {
            return;
        }

        setloadingIndicatorText('Die Krankheit der Pflanze wird bestimmt...')
        setShowLoadingIndicator(true);
        console.log("start identifyDiesease")
        const result = await identifyDisease(params.uriLeaf);
        setDiseaseName(result);
        setShowLoadingIndicator(false);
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
            <Pressable onPress={identifyDiseaseWithAPI} style={styles.identifyBtn} >
                <Text>Identify Disease</Text>
                </Pressable>
            <Text>Result {diseaseName}</Text>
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
})