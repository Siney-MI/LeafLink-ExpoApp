// Implementation der Health Logik

import { Plant } from '@/database/types/Plants';
import { PlantService } from '../services/plants/plantService';
import { calculateLastWatered } from './calculatePlantInfos';

export async function updateHealth(plant: Plant): Promise<void> {
    console.log(`updating Plant (${plant.nickName} / ${plant.Name})`);

    // Gesund: max. Health = 10 | Krank: max.Health = 5
    const maxHealth = plant.disease === '' ? 10 : 5 ;
    const currentPlantHealt = plant.Health;

    // E.g.: Days_until_watering = 10 --> firstLost  = 15
    const firstLost = plant.Days_until_watering + plant.Days_until_watering / 2;

    // E.g.: Days_until_watering = 10 --> deadT  = 30
    const deadT = plant.Days_until_watering * 3;

    const lastWateredD = calculateLastWatered(plant);

    // Wenn es noch im "Gießintervall" liegt, soll sich an Health nix verändern
    if (lastWateredD < firstLost) {
        // Health muss nicht in firestore geupdatet werden.
        console.log(`Plant: ${plant.nickName} / ${plant.Name} is fine`);
        return;
    }

    // Wenn sie über dem Zeitpunkt für den Tod ist, soll sie "sterben"
    if (lastWateredD >= deadT) {
        // update Health + Alive
        console.log(`Plant: ${plant.nickName} / ${plant.Name} is dead`);

        await PlantService.updatePlant(plant.id, { Health: 0, Alive: false });
        return;
    }

    // E.g.: (30 - 15) / 10 = 15 / 10 = 1,5
    const looseHpInterval = (deadT - firstLost) / 10;

    // E.g.: (20 - 15) / 1,5 = 5 / 1,5 = 3,33 = 3 --> When the user did not water the plant for 20 Days the Plant is loosing 3 HP
    const loosingHP = (lastWateredD - firstLost) / looseHpInterval;

    const newHealth = Math.floor(maxHealth - loosingHP);

    // console.log(`Plant: ${plant.nickName} / ${plant.Name} is loosing ${loosingHP} -> new HP: ${newHealth}`)

    // update plant (Health)
    await PlantService.updatePlant(plant.id, { Health: newHealth });
}

export async function gainHealth(plant: Plant) {
    const currentPlantHealt = plant.Health;
    const lastWateredD = calculateLastWatered(plant);

    // Wenn die Pflanze zu früh gegeossen wurde, soll sie nicht regenerieren
    if (lastWateredD < plant.Days_until_watering / 2) {
        return;
    }

    if (currentPlantHealt === 10) {
        return;
    } else if (currentPlantHealt >= 7 && currentPlantHealt < 10) {
        // gain full hp
        await PlantService.updatePlant(plant.id, { Health: 10 });
        return;
    } else if (currentPlantHealt >= 5 && currentPlantHealt < 7) {
        // gain 2hp
        await PlantService.updatePlant(plant.id, {
            Health: currentPlantHealt + 2,
        });
        return;
    } else if (currentPlantHealt >= 1 && currentPlantHealt < 5) {
        // gain 3hp
        await PlantService.updatePlant(plant.id, {
            Health: currentPlantHealt + 3,
        });
        return;
    }
}
