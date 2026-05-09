import { colors } from '../../constants/colors';
import { StyleSheet, Text, View } from 'react-native';

export default function SettingScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Hier kommen die Settings hin C:</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background.background,
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
