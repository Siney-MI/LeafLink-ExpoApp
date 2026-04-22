// src/schema/schema.ts
import { DocumentData } from "firebase/firestore";

// ========== Pflanzen ==========
export interface Plant {
  id: string;
  name: string;
  species: string;
  description: string;
  daysUntilWatering: number;
  daysUntilFertilizing: number;
  daysUntilRepotting: number;
  level: number;
  location: string;
  lightRequirement: number; // 1-10
  isAlive: boolean;
  health: 1 | 2 | 3;
}

export const plantConverter = {
  toFirestore: (plant: Plant) => ({ ...plant }),
  fromFirestore: (snapshot: DocumentData) => ({
    id: snapshot.id,
    ...snapshot.data(),
  } as Plant),
};

// ========== Nutzer ==========
export interface User {
  id: string;
  username: string;
  email: string;
  password: string; 
  level?: number;
}

export const userConverter = {
  toFirestore: (user: User) => ({ ...user }),
  fromFirestore: (snapshot: DocumentData) => ({
    id: snapshot.id,
    ...snapshot.data(),
  } as User),
};