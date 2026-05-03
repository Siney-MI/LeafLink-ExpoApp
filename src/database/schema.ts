import { schema, Typesaurus } from 'typesaurus';

import '../../firebaseConfig';

export interface ConnectionTest {
    message: string;
    timestamp: Date;
}

export const db = schema(($) => ({
    connectionTests: $.collection<ConnectionTest>(),
}));

export type Schema = Typesaurus.Schema<typeof db>;
