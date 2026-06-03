import React from 'react';
import { StyleSheet } from 'react-native';
import { ThemedView } from '../../../components/themed-view';
import { colors } from '../../../constants/colors';
import ChooseScreen from './chooseScreen';

export default function CameraScreen() {

    // const params = useLocalSearchParams<{
    //     plantId?: string;
    // }>();

    // useEffect(() => {
    //     console.log("UeseEffect");
    //     if (params.plantId) {
    //     console.log("UeseEffect if");

    //         router.push({
    //             pathname: '/camera/addPlant',
    //             params: { plantId: params.plantId },
    //         })

    //     }
    // }, [params.plantId])

    return (
        <ThemedView style={styles.container}>
            <ChooseScreen />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
});
