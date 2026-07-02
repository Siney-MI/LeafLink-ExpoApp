import AddEditPlantDialog from '../../components/ownComponents/addEditPlantDialog';
import { useLocalSearchParams } from 'expo-router';

export default function EditPlant() {
    const params = useLocalSearchParams<{
        // uriLeaf: string;
        // uriFlower: string;
        plantId: string;
        vaseUrl: string;
        bodyUrl: string;
        eyesUrl: string;
        mouthUrl: string;
        glassesUrl: string;
        hatUrl: string;
        hueAngle: string;
    }>();

    return (
        <AddEditPlantDialog
            // uriLeaf={params.uriLeaf}
            // uriFlower={params.uriFlower}
            plantId={params.plantId}
            vaseUrl={params.vaseUrl}
            bodyUrl={params.bodyUrl}
            eyesUrl={params.eyesUrl}
            mouthUrl={params.mouthUrl}
            glassesUrl={params.glassesUrl}
            hatUrl={params.hatUrl}
            hueAngle={params.hueAngle}
        />
    );
}
