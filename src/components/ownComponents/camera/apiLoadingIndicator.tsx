import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Spinner } from '../../../components/ui/spinner';
import { colors } from '../../../constants/colors';

interface APILoadingIndicatorProps {
    text: string;
}

const { width } = Dimensions.get('window');

export function APILoadingIndicator({ text }: APILoadingIndicatorProps) {
    return (
        <View style={styles.frame}>
            <View style={styles.container}>
                <View style={styles.spinnerWrapper}>
                    <Spinner size={'large'} color={colors.background.white} />
                </View>
                <Text style={styles.text}>{text}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    frame: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
    },
    container: {
        width: width * 0.7,
        paddingVertical: 24,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 24,
        backgroundColor: colors.green.success300,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    spinnerWrapper: {
        marginBottom: 16,
    },
    text: {
        color: colors.background.white,
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.3,
    },
});
