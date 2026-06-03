import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';

export default function ChooseScreen() {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Hinzufügen</Text>
                <Text style={styles.subtitle}>
                    Wie möchtest du deine Pflanze erfassen?
                </Text>

                <View style={styles.cardContainer}>
                    <Link
                        href={{
                            pathname: '../../camera/cameraScreen',
                            params: {},
                        }}
                        push
                        asChild
                    >
                        <Pressable
                            style={StyleSheet.flatten([
                                styles.optionRow,
                                styles.rowTop,
                                { backgroundColor: colors.green.lightGreen },
                            ])}
                        >
                            <View
                                style={StyleSheet.flatten([
                                    styles.iconContainer,
                                    { backgroundColor: colors.green.detailA },
                                ])}
                            >
                                <Icons.magnifyScan.Lib
                                    name={Icons.magnifyScan.name}
                                    size={20}
                                    color={colors.green.success700}
                                />
                            </View>

                            <View>
                                <Text style={styles.buttonTitle}>
                                    Pflanze scannen
                                </Text>
                                <Text style={styles.buttonSub}>
                                    Art & Pflegehinweise
                                </Text>
                            </View>
                        </Pressable>
                    </Link>

                    <Link
                        href={{
                            pathname: '../../camera/baustelle',
                            params: {},
                        }}
                        push
                        asChild
                    >
                        <Pressable
                            style={StyleSheet.flatten([
                                styles.optionRow,
                                { backgroundColor: colors.error.error0 },
                            ])}
                        >
                            <View
                                style={StyleSheet.flatten([
                                    styles.iconContainer,
                                    { backgroundColor: colors.error.error50 },
                                ])}
                            >
                                <Icons.stethoscope.Lib
                                    name={Icons.stethoscope.name}
                                    size={20}
                                    color={colors.error.brown}
                                />
                            </View>

                            <View>
                                <Text style={styles.buttonTitle}>
                                    Krankheit diagnostizieren
                                </Text>
                                <Text style={styles.buttonSub}>
                                    Symptome analysieren
                                </Text>
                            </View>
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
                        <Pressable
                            style={StyleSheet.flatten([
                                styles.optionRow,
                                styles.rowBottom,
                                { backgroundColor: colors.blue.pastelBlue },
                            ])}
                        >
                            <View
                                style={[
                                    styles.iconContainer,
                                    { backgroundColor: colors.blue.lightBlue },
                                ]}
                            >
                                <Icons.penToSquare.Lib
                                    name={Icons.penToSquare.name}
                                    size={20}
                                    color={colors.blue.greyBlue}
                                />
                            </View>
                            <View>
                                <Text style={styles.buttonTitle}>
                                    Daten händisch eingeben
                                </Text>
                                <Text style={styles.buttonSub}>
                                    Manuelle Erfassung
                                </Text>
                            </View>
                        </Pressable>
                    </Link>
                </View>
            </View>
            <View style={styles.gifWrapper}>
                <Image
                    source={require('../../../../assets/images/ani/Kohl.gif')}
                    style={styles.gifStyle}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: 25,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: colors.text.main,
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: colors.text.secondary,
        textAlign: 'center',
        marginBottom: 30,
    },

    iconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },

    cardContainer: {
        borderRadius: 25,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: colors.black.black,
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },

    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20,
    },

    rowTop: {
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },
    rowBottom: {
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
    },

    buttonTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text.main,
    },
    buttonSub: {
        fontSize: 13,
        color: colors.text.secondary,
        marginTop: 2,
    },
    gifWrapper: {
        marginTop: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gifStyle: {
        width: 300,
        height: 300,
        resizeMode: 'contain',
    },
});
