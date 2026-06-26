import { Plant } from '@/database/types/Plants';

export default function calculatePlantAge(plant: Plant): number {
    let age = Math.floor(
        (Date.now() - plant.Created_at.toDate().getTime()) /
            (1000 * 60 * 60 * 24),
    );
    return age;
}

export function calculateLastWatered(plant: Plant): number {
    if (plant.Last_watered) {
        console.log(`last watered: ${plant.Last_watered.toDate()}`);
        let last_watered = Math.floor(
            (Date.now() - plant.Last_watered.toDate().getTime()) /
                (1000 * 60 * 60 * 24),
        );
        return last_watered;
    }
    return 0;
}

export function calculateLastFertilised(plant: Plant): number {
    if (plant.Last_fertilised) {
        let last_fertilised = Math.floor(
            (Date.now() - plant.Last_fertilised.toDate().getTime()) /
                (1000 * 60 * 60 * 24),
        );
        return last_fertilised;
    }
    return 0;
}

export function calculateLastRepotted(plant: Plant): number {
    if (plant.Last_repotted) {
        let last_repotted = Math.floor(
            (Date.now() - plant.Last_repotted.toDate().getTime()) /
                (1000 * 60 * 60 * 24),
        );
        return last_repotted;
    }
    return 0;
}
