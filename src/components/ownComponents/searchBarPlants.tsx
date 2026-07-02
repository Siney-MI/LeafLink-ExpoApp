import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Input, InputField, InputSlot } from '../ui/input';

interface SearchBarProps {
    onSearchTextChange: (text: string) => void;
}

export default function SearchBarPlants({
    onSearchTextChange,
}: SearchBarProps) {
    const [searchInput, setSearchInput] = useState('');

    const handleChange = (text: string) => {
        setSearchInput(text);
        onSearchTextChange(text);
    };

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
                    source={require('../../../assets/images/tabIcons/plant.png')}
                    style={{ width: 30, height: 30 }}
                    resizeMode="contain"
                />
            </InputSlot>
            <InputField
                placeholder="Finde deine Pflanze..."
                value={searchInput}
                onChangeText={handleChange}
            />
        </Input>
    );
}

const styles = StyleSheet.create({
    input: {
        height: 50,
    },
});
