import { doc, getDoc, Timestamp } from "firebase/firestore";
import { Double } from "react-native/Libraries/Types/CodegenTypes";


export interface Plant {
    name: string;
    species: string;
    description: string;
    level: number;
    health: number;
    daysUntilWatering: number;
    daysUntilFertilising: number;
    daysUntilRepotting: number;
    lightRequired: number;
    roomPosition: string;
    alive: boolean;
    createdAt: Timestamp;

}

export const plantConverter = {
    toFirestore: (plant: Plant) => ({
        name: plant.name,
        species: plant.species,
        description: plant.description,
        level: plant.level,
        health: plant.health,
        daysUntilWatering: plant.daysUntilWatering,
        daysUntilFertilising: plant.daysUntilFertilising,
        daysUntilRepotting: plant.daysUntilRepotting,
        lightRequired: plant.lightRequired,
        roomPosition: plant.roomPosition,
        alive: plant.alive,
        createdAt: plant.createdAt,
    }),
    fromFirestore: (snapshot: any) => {
        const data = snapshot.data();
        return {
        name: data.name,
        species: data.species,
        description: data.description,
        level: data.level,
        health: data.health,
        daysUntilWatering: data.daysUntilWatering,
        daysUntilFertilising: data.daysUntilFertilising,
        daysUntilRepotting: data.daysUntilRepotting,
        lightRequired: data.lightRequired,
        roomPosition: data.roomPosition,
        alive: data.alive,
        createdAt: data.createdAt,
        } as Plant;
    }
};
