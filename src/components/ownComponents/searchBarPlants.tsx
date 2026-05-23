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
                    source={require('../../../assets/images/tabIcons/psychiatry_70dp_000000_FILL0_wght400_GRAD0_opsz48.png')}
                    style={{ width: 30, height: 30 }}
                    resizeMode="contain"
                />
            </InputSlot>
            <InputField
                placeholder="Find your plant..."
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
