import { Link } from 'expo-router';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/colors';
import { Icons } from '../../constants/icons.';

const { width } = Dimensions.get('window');

export default function ChooseScreen() {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Hinzufügen</Text>
                <Text style={styles.subtitle}>
                    Wie möchtest du deine Pflanze erfassen?
                </Text>

                <Link
                    href={{
                        pathname: '../../camera/cameraScreen',
                        params: {},
                    }}
                    push
                    asChild
                >
                    <Pressable style={styles.cameraPressable}>
                        <Icons.magnifyScan.Lib
                            name={Icons.magnifyScan.name}
                            size={30}
                            color={colors.background.white}
                        />
                        <Text style={styles.cameraText}> Pflanze scannen</Text>
                    </Pressable>
                </Link>

                <Link
                    href={{
                        pathname: '../../camera/addPlant',
                        params: {},
                    }}
                    push
                    asChild
                >
                    <Pressable style={styles.skipPressable}>
                        <Icons.penToSquare.Lib
                            name={Icons.penToSquare.name}
                            size={25}
                            color={colors.text.main}
                        />
                        <Text style={styles.skipText}>
                            {' '}
                            Daten händisch eingeben
                        </Text>
                    </Pressable>
                </Link>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        width: '100%',
        paddingHorizontal: 30,
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#333',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 40,
    },
    cameraPressable: {
        width: width * 0.8,
        height: 56,
        backgroundColor: colors.green.success300,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: colors.blue.blue,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    cameraText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    skipPressable: {
        width: width * 0.8,
        height: 56,
        backgroundColor: colors.orange.orange100,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    skipText: {
        color: '#444',
        fontSize: 16,
        fontWeight: '500',
    },
});
