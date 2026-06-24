import { Plant } from '@/database/types/Plants';

export default function calculatePlantAge(plant: Plant): number {
    let age = Math.floor(
        (Date.now() - plant.Created_at.toDate().getTime()) /
            (1000 * 60 * 60 * 24),
    );
    return age;
}

export function calculateLastWatered(plant: Plant): number {
    let last_watered = Math.floor(
        (Date.now() - plant.Last_watered.toDate().getTime()) /
            (1000 * 60 * 60 * 24),
    );
    return last_watered;
}

export function calculateLastFertilised(plant: Plant): number {
    let last_fertilised = Math.floor(
        (Date.now() - plant.Last_fertilised.toDate().getTime()) /
            (1000 * 60 * 60 * 24),
    );
    return last_fertilised;
}

export function calculateLastRepotted(plant: Plant): number {
    let last_repotted = Math.floor(
        (Date.now() - plant.Last_repotted.toDate().getTime()) /
            (1000 * 60 * 60 * 24),
    );
    return last_repotted;
}
