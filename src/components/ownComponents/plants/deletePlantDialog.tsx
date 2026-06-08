import { useState } from "react"
import { ThemedText } from "../../themed-text"
import { AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, AlertDialogFooter, AlertDialogHeader } from "../../ui/alert-dialog"
import { Button, ButtonText } from "../../ui/button"
import { Heading } from "../../ui/heading"

interface DeleteDialogProps {
    onClose: (deleteItem: boolean) => void;
}

export function DeletePlantDialog({onClose}: DeleteDialogProps) {

    //const [deleteItem, setDeleteItem] = useState<boolean>();

    const handleClose = (deleteItem: boolean = false) => {
        onClose(deleteItem);
    }

    return (
        <AlertDialog isOpen={true} size="md">
            <AlertDialogBackdrop />
            <AlertDialogContent>
                <AlertDialogHeader>
                    <Heading className="text-typography-950 font-semibold" size="md">
                        Pflanze Löschen
                    </Heading>
                </AlertDialogHeader>
                <AlertDialogBody className="mt-3 mb-4">
                    <ThemedText>
                        Möchtest du diese Pflanze wirklich löschen?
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
                        <ButtonText>Löschen</ButtonText>
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}