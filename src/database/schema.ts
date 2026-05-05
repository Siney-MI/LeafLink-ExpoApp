import { schema, Typesaurus } from 'typesaurus';

import '../../firebaseConfig';

export interface ConnectionTest {
    message: string;
    timestamp: Date;
}

export interface Plant {
    Alive: boolean;
    Created_at: Date;
    Days_until_fertilising: number;
    Days_until_repotting: number;
    Days_until_watering: number;
    Description: string;
    Health: number;
    Level: number;
    Light_required: number;
    Name: string;
    Room_position: string;
    Species: string;
}

export const db = schema(($) => ({
    connectionTests: $.collection<ConnectionTest>(),
    Plants: $.collection<Plant>(),
}));

export type Schema = Typesaurus.Schema<typeof db>;
