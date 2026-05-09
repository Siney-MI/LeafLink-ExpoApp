import {
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Button, ButtonIcon, ButtonText } from '../../../components/ui/button';
import { Plant } from '../../../database/types/Plants';

interface PlantFilterProps {
    title: string;
    icon: string;
    attribute: string;
    value: any;
    returnQueryResult: any;
}

export function PlantFilter({
    title,
    icon,
    attribute,
    value,
    returnQueryResult,
}: PlantFilterProps) {
    const [buttonPressed, setButtonPressed] = useState<boolean>(false);

    async function startQuery() {
        let plants: Plant[] = [];
        const db = getFirestore();

        if (buttonPressed) {
            const querySnapshot = await getDocs(collection(db, 'Plants'));
            querySnapshot.forEach((doc) => {
                console.log(doc.data());
                let plant: Plant = {
                    id: doc.id,
                    ...doc.data(),
                } as Plant;
                plants.push(plant);
            });

            setButtonPressed(false);

            returnQueryResult(plants);
        } else {
            const q = query(
                collection(db, 'Plants'),
                where(attribute, '==', value),
            );

            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((doc) => {
                console.log(doc.data());
                let plant: Plant = {
                    id: doc.id,
                    ...doc.data(),
                } as Plant;
                plants.push(plant);
            });

            setButtonPressed(true);

            returnQueryResult(plants);
        }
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
