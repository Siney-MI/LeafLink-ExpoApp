import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../../components/themed-text';
import { colors } from '../../../constants/colors';
import {
    Drawer,
    DrawerBackdrop,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
} from '../../ui/drawer';
import { PlantFilter } from './plantFilter';
import {
    Slider,
    SliderTrack,
    SliderFilledTrack,
    SliderThumb,
} from '../../ui/slider';

interface PlantFilterDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    filterAlive: 'alive' | 'dead' | null;
    setFilterAlive: React.Dispatch<
        React.SetStateAction<'alive' | 'dead' | null>
    >;
    filterDaysUntilWatering: number | null;
    setFilterDaysUntilWatering: React.Dispatch<
        React.SetStateAction<number | null>
    >;
    filterDaysUntilFertilizing: number | null;
    setFilterDaysUntilFertilizing: React.Dispatch<
        React.SetStateAction<number | null>
    >;
}

export function PlantFilterDrawer({
    isOpen,
    onClose,
    filterAlive,
    setFilterAlive,
    filterDaysUntilWatering,
    setFilterDaysUntilWatering,
    filterDaysUntilFertilizing,
    setFilterDaysUntilFertilizing,
}: PlantFilterDrawerProps) {
    const insets = useSafeAreaInsets();

    return (
        <Drawer isOpen={isOpen} onClose={onClose} anchor="bottom" size="md">
            <DrawerBackdrop />
            <DrawerContent style={{ backgroundColor: colors.background.white }}>
                <DrawerHeader style={styles.drawerHeader}>
                    <ThemedText style={styles.drawerTitle}>
                        Filter Optionen
                    </ThemedText>
                </DrawerHeader>

                <DrawerBody style={{ paddingHorizontal: 4 }}>
                    <View
                        style={[
                            styles.drawerFilterContainer,
                            { paddingBottom: insets.bottom + 20 },
                        ]}
                    >
                        <Text style={styles.filterSectionLabel}>Status</Text>
                        <PlantFilter
                            title="Alle"
                            isActive={
                                filterAlive === null &&
                                filterDaysUntilWatering === null &&
                                filterDaysUntilFertilizing === null
                            }
                            onToggle={() => {
                                setFilterAlive(null);
                                setFilterDaysUntilWatering(null);
                                setFilterDaysUntilFertilizing(null);
                            }}
                        />
                        <PlantFilter
                            title="Am Leben"
                            isActive={filterAlive === 'alive'}
                            onToggle={() =>
                                setFilterAlive((prev) =>
                                    prev === 'alive' ? null : 'alive',
                                )
                            }
                        />
                        <PlantFilter
                            title="Friedhof"
                            isActive={filterAlive === 'dead'}
                            onToggle={() =>
                                setFilterAlive((prev) =>
                                    prev === 'dead' ? null : 'dead',
                                )
                            }
                        />

                        <Text style={styles.filterSectionLabel}>Gießen</Text>
                        <PlantFilter
                            title="Morgen gießen"
                            isActive={filterDaysUntilWatering === 1}
                            onToggle={() =>
                                setFilterDaysUntilWatering((prev) =>
                                    prev === 1 ? null : 1,
                                )
                            }
                        />
                        <PlantFilter
                            title="In 7 Tagen gießen"
                            isActive={filterDaysUntilWatering === 7}
                            onToggle={() =>
                                setFilterDaysUntilWatering((prev) =>
                                    prev === 7 ? null : 7,
                                )
                            }
                        />

                        <Text style={styles.filterSectionLabel}>Düngen</Text>
                        <PlantFilter
                            title="Morgen düngen"
                            isActive={filterDaysUntilFertilizing === 1}
                            onToggle={() =>
                                setFilterDaysUntilFertilizing((prev) =>
                                    prev === 1 ? null : 1,
                                )
                            }
                        />
                        <PlantFilter
                            title="In 7 Tagen düngen"
                            isActive={filterDaysUntilFertilizing === 7}
                            onToggle={() =>
                                setFilterDaysUntilFertilizing((prev) =>
                                    prev === 7 ? null : 7,
                                )
                            }
                        />
                    </View>
                </DrawerBody>

                <DrawerFooter style={{ paddingBottom: insets.bottom + 12 }}>
                    <TouchableOpacity
                        style={styles.closeDrawerButton}
                        onPress={onClose}
                    >
                        <Text style={styles.closeDrawerButtonText}>
                            Schließen
                        </Text>
                    </TouchableOpacity>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

const styles = StyleSheet.create({
    drawerHeader: {
        borderBottomWidth: 1,
        borderBottomColor: colors.green.detailA,
        paddingVertical: 16,
    },
    drawerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
    },
    drawerFilterContainer: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        gap: 8,
        alignItems: 'stretch',
    },
    filterSectionLabel: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.green.success700,
        marginTop: 14,
        marginBottom: 4,
    },
    closeDrawerButton: {
        backgroundColor: colors.green.success300,
        paddingVertical: 12,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
    },
    closeDrawerButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
