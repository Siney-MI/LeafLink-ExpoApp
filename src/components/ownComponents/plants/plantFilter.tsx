import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';

interface PlantFilterProps {
    title: string;
    isActive: boolean;
    onToggle: () => void;
}

export function PlantFilter({ title, isActive, onToggle }: PlantFilterProps) {
    const renderIcon = () => {
        let iconData: (typeof Icons)[keyof typeof Icons] = Icons.leaf;
        if (title === 'Alle') {
            iconData = Icons.thumbnails;
        } else if (title === 'Am Leben') {
            iconData = Icons.smile;
        } else if (title === 'Friedhof') {
            iconData = Icons.grave;
        } else if (title.includes('krank')) {
            iconData = Icons.sick;
        } else if (title.includes('gießen')) {
            iconData = Icons.droplet;
        } else if (title.includes('düngen')) {
            iconData = Icons.apple;
        }
        const { Lib: IconComponent, name } = iconData;
        const iconColor = isActive ? colors.green.darkGreen : colors.text.main;

        return (
            <IconComponent
                name={name}
                size={18}
                color={iconColor}
                style={styles.iconStyle}
            />
        );
    };

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onToggle}
            style={[styles.button, isActive && styles.pressedButton]}
        >
            {renderIcon()}

            <Text style={[styles.buttonText, isActive && styles.textActive]}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.white,
        borderColor: colors.green.detailA,
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 10,
        width: '100%',
        alignSelf: 'auto',
    },
    pressedButton: {
        backgroundColor: colors.green.lightGreen,
        borderColor: colors.green.success700,
    },
    iconText: {
        fontSize: 14,
        marginRight: 4,
    },
    iconStyle: {
        marginRight: 8,
    },
    buttonText: {
        color: colors.text.main,
        fontSize: 15,
        fontWeight: '600',
        flex: 1,
    },
    textActive: {
        color: colors.green.darkGreen,
    },
});
