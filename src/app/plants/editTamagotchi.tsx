import { useLocalSearchParams } from 'expo-router';
import AddEditTamagotchiDialog from '../../components/ownComponents/addEditTamagotchiDialog';

export default function EditTamagotchi() {

    const params = useLocalSearchParams<{
        plantId: string,
        // uriLeaf: string;
        // uriFlower?: string;
        name: string;
        nickName: string,
        description: string;
        species: string;
        roomPosition: string;
        householdId: string;
        waterDays: string; // params kommen immer als String an --> müssen also später in number gecasted werden
        fertDays: string; // params kommen immer als String an --> müssen also später in number gecasted werden
        repotDays: string; // params kommen immer als String an --> müssen also später in number gecasted werden
        lightReq: string; // params kommen immer als String an --> müssen also später in number gecasted werden
    }>();

    return (
        <AddEditTamagotchiDialog
            plantId={params.plantId}
            // uriLeaf={params.uriLeaf}
            // uriFlower={params.uriFlower}
            name={params.name}
            nickName={params.nickName}
            description={params.description}
            species={params.species}
            roomPosition={params.roomPosition}
            householdId={params.householdId}
            waterDays={Number(params.waterDays)}
            fertDays={Number(params.fertDays)}
            repotDays={Number(params.repotDays)}
            lightReq={Number(params.lightReq)}
        /> // hier fehlt noch die Übergabe der Argumente an den Dialog
    );
}
