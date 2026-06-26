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

interface ReviveDialogProps {
    onClose: (reviveItem: boolean) => void;
}

export function RevivePlantDialog({ onClose }: ReviveDialogProps) {
    //const [reviveItem, setreviveItem] = useState<boolean>();

    const handleClose = (reviveItem: boolean = false) => {
        onClose(reviveItem);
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
                        Pflanze Wiederbeleben?
                    </Heading>
                </AlertDialogHeader>
                <AlertDialogBody className="mb-4 mt-3">
                    <ThemedText>
                        Möchtest du diese Pflanze wirklich wiederbeleben? Sie
                        bekommt 5 Leben!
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
                        <ButtonText>Wiederbeleben</ButtonText>
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
