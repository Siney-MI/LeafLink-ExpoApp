export type Household = {
    id: string;
    household_id: string;
    household_name: string;
    household_password: string;
    members: string[];
    owner: string;
    rooms: string[];
    lockedCosmetics: Record<string, boolean>;
    amber: number;
};
