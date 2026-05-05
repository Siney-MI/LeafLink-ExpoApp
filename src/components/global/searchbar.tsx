import { Input, InputField, InputIcon, InputSlot } from "../ui/input";
import { Image } from 'react-native';

export default function SearchBar() {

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
                style={{width:30, height: 30}}
                resizeMode="contain"
                />
            </InputSlot>
            <InputField placeholder="Find your plant..." />
        </Input>
    )
}