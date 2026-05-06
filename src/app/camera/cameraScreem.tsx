import { colors } from '../../constants/colors';
import { StyleSheet, Text, View } from 'react-native';

export default function CameraScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Hier kommt die Kamera hin </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.white,
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
