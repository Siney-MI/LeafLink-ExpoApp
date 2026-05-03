export interface Plant {
    name: string;
    roomID: string;
    houseID: string;
}

export const plantConverter = {
    toFirestore: (plant: Plant) => ({
        name: plant.name,
        roomID: plant.roomID,
        houseID: plant.houseID,
    }),
    fromFirestore: (snapshot: any) => {
        const data = snapshot.data();
        return {
            name: data.name,
            roomID: data.roomID,
            houseID: data.houseID,
        } as Plant;
    },
};
