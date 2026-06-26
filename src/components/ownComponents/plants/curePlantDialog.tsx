import { ThemedText } from '../../themed-text';
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
} from '../../ui/alert-dialog';
import { Button, ButtonText } from '../../ui/button';
import { Heading } from '../../ui/heading';

interface CureDialogProps {
    onClose: (cureItem: boolean) => void;
}

export function CurePlantDialog({ onClose }: CureDialogProps) {
    //const [cureItem, setcureItem] = useState<boolean>();

    const handleClose = (cureItem: boolean = false) => {
        onClose(cureItem);
    };

    return (
        <AlertDialog isOpen={true} size="md">
            <AlertDialogBackdrop />
            <AlertDialogContent>
                <AlertDialogHeader>
                    <Heading
                        className="font-semibold text-typography-950"
                        size="md"
                    >
                        Pflanze heilen?
                    </Heading>
                </AlertDialogHeader>
                <AlertDialogBody className="mb-4 mt-3">
                    <ThemedText>
                        Ist deine Pflanze wirklich nicht mehr krank?
                    </ThemedText>
                </AlertDialogBody>
                <AlertDialogFooter className="">
                    <Button
                        variant="outline"
                        action="secondary"
                        onPress={() => handleClose(false)}
                        size="sm"
                    >
                        <ButtonText>Abbrechen</ButtonText>
                    </Button>
                    <Button size="sm" onPress={() => handleClose(true)}>
                        <ButtonText>heilen</ButtonText>
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );

}