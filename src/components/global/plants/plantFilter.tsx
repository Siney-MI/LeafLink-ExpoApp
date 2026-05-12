import { FilterConfig, useSearchFilter } from '../../../hooks/use-search-filter';
import {
    WhereFilterOp
} from '@react-native-firebase/firestore';
import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Button, ButtonIcon, ButtonText } from '../../../components/ui/button';
import { Plant } from '../../../database/types/Plants';

interface PlantFilterProps {
    title: string;
    icon: string;
    data: Plant[];
    attribute: string;
    comparisonOperator: WhereFilterOp;
    value: any;
    returnQueryResult: any;
}

const filterConfigs: FilterConfig<Plant>[] = [
    { key: 'Alive', type: 'boolean', label: 'Alive' },
    { key: 'Days_until_watering', type: 'select', label: 'Water in ... Days' }
];

export function PlantFilter({
    title,
    icon,
    data,
    attribute,
    value,
    comparisonOperator,
    returnQueryResult,
}: PlantFilterProps) {
    const [buttonPressed, setButtonPressed] = useState<boolean>(false);


    const {
        filteredData,
        searchQuery,
        setSearchQuery,
        setActiveFilters,
        setSortConfig
    } = useSearchFilter(data, ['Alive'], filterConfigs);

    async function startQuery() {
        () => setActiveFilters({ value: 'Alive' })

        returnQueryResult(filteredData);
    }

    if (buttonPressed) {
        return (
            <Button onPress={startQuery} style={styles.pressedButton}>
                <ButtonText style={styles.buttonText}>{title}</ButtonText>
                <ButtonIcon>
                    {' '}
                    <Image
                        source={require('../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png')}
                    />
                </ButtonIcon>
            </Button>
        );
    } else {
        return (
            <Button onPress={startQuery} style={styles.button}>
                <ButtonText style={styles.buttonText}>{title}</ButtonText>
                <ButtonIcon>
                    {' '}
                    <Image
                        source={require('../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png')}
                    />
                </ButtonIcon>
            </Button>
        );
    }
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#F5FaF4',
        borderColor: '#66B584',
        borderRadius: 50,
        borderWidth: 1,
        width: 150,
        height: 45,
    },
    pressedButton: {
        backgroundColor: '#66B584',
        borderColor: '#036629',
        borderRadius: 50,
        borderWidth: 1,
        width: 150,
        height: 45,
    },
    buttonText: {
        color: '#171717',
    },
});
