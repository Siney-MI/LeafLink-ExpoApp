import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { Plant } from '../../../database/types/Plants';
import { Button, ButtonIcon, ButtonText } from '../../ui/button';

interface PlantFilterProps {
    title: string;
    isActive: boolean;
    onToggle: () => void;
}

export function PlantFilter({ title, isActive, onToggle }: PlantFilterProps) {
    return (
        <Button
            onPress={onToggle}
            style={isActive ? styles.pressedButton : styles.button}
        >
            <ButtonText style={styles.buttonText}>{title}</ButtonText>
            <ButtonIcon>
                <Image
                    source={require('../../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png')}
                />
            </ButtonIcon>
        </Button>
    );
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
