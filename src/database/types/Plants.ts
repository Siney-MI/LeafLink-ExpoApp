import { Timestamp } from '@react-native-firebase/firestore';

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
    Room_position: string;
    Species: string;
    householdId: string;
    cloudinaryFlowerURL: string;
    cloudinaryLeafURL: string;
    tamagotchi?: {
        bodyShape: string;
        leafShape: string;
        potShape: string;
        bodyColor: string;
        potColor: string;
    };
};
