import AddEditPlantDialog from '../../components/ownComponents/addEditPlantDialog';
import { useLocalSearchParams } from 'expo-router';

export default function EditPlant() {
    const params = useLocalSearchParams<{
        // uriLeaf: string;
        // uriFlower: string;
        plantId: string;
    }>();

    return (
        <AddEditPlantDialog
            // uriLeaf={params.uriLeaf}
            // uriFlower={params.uriFlower}
            plantId={params.plantId}
        />
    );
}
