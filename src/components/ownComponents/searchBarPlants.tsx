import {
    collection,
    getDocs,
    getFirestore,
    query,
    where,
} from '@react-native-firebase/firestore';
import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Plant } from '../../database/types/Plants';
import { Input, InputField, InputSlot } from '../ui/input';

interface SearchBarProps {
    returnQueryResult: any;
}

export default function SearchBarPlants({ returnQueryResult }: SearchBarProps) {
    const [searchInput, setSearchInput] = useState<string>();

    let plants: Plant[] = [];

    async function startQuery() {
        const db = getFirestore();

        // firebase version of string.Contains(searchInput) --> from: https://stackoverflow.com/questions/46568142/google-firestore-query-on-substring-of-a-property-value-text-search
        const q = query(
            collection(db, 'Plants'),
            where('Name', '>=', searchInput),
            where('Name', '<=', searchInput + '\uf8ff'),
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

        returnQueryResult(plants);
    }

    return (
        <Input
            variant="outline"
            size="md"
            isDisabled={false}
            isInvalid={false}
            isReadOnly={false}
            style={styles.input}
        >
            <InputSlot className="pl-3">
                <Image
                    source={require('../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png')}
                    style={{ width: 30, height: 30 }}
                    resizeMode="contain"
                />
            </InputSlot>
            <InputField
                placeholder="Find your plant..."
                value={searchInput}
                onChangeText={setSearchInput}
                onSubmitEditing={startQuery}
                //style={styles.inputField}
            />
        </Input>
    );
}

const styles = StyleSheet.create({
    input: {
        height: 50,
    },
});
