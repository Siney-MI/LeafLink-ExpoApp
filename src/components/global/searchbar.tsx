import { Dispatch, SetStateAction, useState } from 'react';
import { Image } from 'react-native';
import { Input, InputField, InputSlot } from "../ui/input";
import { Plant } from '../../database/types/Plants';
import { collection, getDoc, getDocs, getFirestore, query, where } from '@react-native-firebase/firestore';

interface SearchBarProps {
    returnQueryResult: any;
}

export default function SearchBar({ returnQueryResult }: SearchBarProps) {

    const [searchInput, setSearchInput] = useState<string>();

    var plants: Plant[] = [];

    async function startQuery() {
        const db = getFirestore()

        // firebase version of string.Contains(searchInput) --> from: https://stackoverflow.com/questions/46568142/google-firestore-query-on-substring-of-a-property-value-text-search 
        const q = query(collection(db, 'Plants'), where('Name', '>=', searchInput), where('Name', '<=', searchInput+ '\uf8ff', ));

        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            console.log(doc.data())
            var plant: Plant = {
                id: doc.id,
                ...doc.data()
            } as Plant;
            plants.push(plant)
        })

        returnQueryResult(plants);
    }

    return (
        <Input
            variant="outline"
            size="md"
            isDisabled={false}
            isInvalid={false}
            isReadOnly={false}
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
            />

        </Input>
    )
}