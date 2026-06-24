import { Timestamp } from '@react-native-firebase/firestore';
import { Tamagotchi } from './Tamagotchi';

export type Plant = {
    id: string;
    Alive: boolean;
    Created_at: Timestamp;
    Days_until_fertilising: number;
    Days_until_repotting: number;
    Days_until_watering: number;
    Last_watered: Timestamp;
    Last_fertilised: Timestamp;
    Last_repotted: Timestamp;
    Description: string;
    Health: number;
    Level: number;
    Light_required: number;
    Name: string;
    nickName: string;
    Room_position: string;
    Species: string;
    disease: string;
    householdId: string;
    cloudinaryFlowerURL: string;
    cloudinaryLeafURL: string;
    tamagotchi: Tamagotchi;
};
