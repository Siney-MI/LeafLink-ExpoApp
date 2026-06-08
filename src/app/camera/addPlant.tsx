import AddEditPlantDialog from '../../components/ownComponents/addEditPlantDialog';
import { useLocalSearchParams } from 'expo-router';

export default function AddPlant() {
    const params = useLocalSearchParams<{
        uriLeaf?: string;
        uriFlower?: string;
    }>();

    return (
        <AddEditPlantDialog
            uriLeaf={params.uriLeaf}
            uriFlower={params.uriFlower}
        />
    );
}
