const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Pfad zum Service Account Key im selben Ordner
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
    console.log(
        '\n\x1b[31m%s\x1b[0m',
        'Fehler: serviceAccountKey.json nicht gefunden!',
    );
    console.log(
        '\nBitte lade den Dienstkonto-Schlüssel aus der Firebase Console herunter:',
    );
    console.log(
        '1. Öffne die Firebase Console -> Zahnrad-Symbol (Projekteinstellungen) -> Dienstkonten.',
    );
    console.log(
        '2. Klicke unten auf den Button "Neuen privaten Schlüssel generieren".',
    );
    console.log(
        `3. Speichere die heruntergeladene JSON-Datei als "serviceAccountKey.json" in diesem Ordner ab:\n   -> ${__dirname}\n`,
    );
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

// Setup Readline für interaktive Terminal-Eingabe
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const askQuestion = (query) => {
    return new Promise((resolve) => rl.question(query, resolve));
};

async function main() {
    console.log('\n=========================================');
    console.log(
        '\x1b[32m%s\x1b[0m',
        '      LEAFLINK PLAYTEST ACCOUNT MANAGER  ',
    );
    console.log('=========================================');
    console.log('Lade Benutzerkonten aus Firebase...');

    try {
        let nextPageToken;
        let allUsers = [];

        // 1. Lade alle User-Profile aus Firebase Auth
        do {
            const listUsersResult = await auth.listUsers(1000, nextPageToken);
            allUsers = allUsers.concat(listUsersResult.users);
            nextPageToken = listUsersResult.pageToken;
        } while (nextPageToken);

        // 2. Gruppiere User in Anonym und E-Mail-User
        const anonymousUsers = allUsers.filter((user) => {
            return (
                !user.email &&
                !user.phoneNumber &&
                user.providerData.length === 0
            );
        });
        const emailUsers = allUsers.filter((user) => {
            return user.email;
        });

        console.log('\nDatenbank-Status:');
        console.log(
            `- Anonyme Gäste: \x1b[36m${anonymousUsers.length} Accounts\x1b[0m`,
        );
        console.log(
            `- Registrierte E-Mail Accounts: \x1b[36m${emailUsers.length} Accounts\x1b[0m`,
        );
        console.log(
            `- Gesamtanzahl im System: \x1b[36m${allUsers.length} Accounts\x1b[0m`,
        );

        if (allUsers.length === 0) {
            console.log('\nKeine Accounts vorhanden. Beende das Skript.');
            rl.close();
            return;
        }

        // 3. Hauptmenü anzeigen
        console.log('\nWas möchtest du tun?');
        console.log('\x1b[33m%s\x1b[0m', '[1] Alle anonymen Gäste löschen');
        console.log(
            '\x1b[33m%s\x1b[0m',
            '[2] Einzelne E-Mail Accounts auswählen und löschen',
        );
        console.log(
            '\x1b[33m%s\x1b[0m',
            '[3] Alle Accounts löschen (Gäste & E-Mail-Accounts)',
        );
        console.log('[4] Beenden');

        const choice = await askQuestion('\nWähle eine Option (1-4): ');

        let selectedUsers = [];

        if (choice === '1') {
            selectedUsers = anonymousUsers;
        } else if (choice === '2') {
            if (emailUsers.length === 0) {
                console.log(
                    '\x1b[31m%s\x1b[0m',
                    '\nKeine E-Mail Accounts registriert.',
                );
                rl.close();
                return;
            }

            console.log('\nVerfügbare E-Mail-Accounts:');
            emailUsers.forEach((user, index) => {
                console.log(
                    `[\x1b[35m${index + 1}\x1b[0m] ${user.email} (${user.displayName || 'Kein Anzeigename'})`,
                );
            });

            const emailInput = await askQuestion(
                '\nGib die Nummern der zu löschenden Accounts ein (z. B. 1,3,4 oder ein einzelner Wert): ',
            );
            const indices = emailInput
                .split(',')
                .map((s) => parseInt(s.trim()) - 1);

            indices.forEach((idx) => {
                if (idx >= 0 && idx < emailUsers.length) {
                    selectedUsers.push(emailUsers[idx]);
                }
            });

            if (selectedUsers.length === 0) {
                console.log(
                    '\x1b[31m%s\x1b[0m',
                    '\nKeine gültige Auswahl getroffen. Abbruch.',
                );
                rl.close();
                return;
            }
        } else if (choice === '3') {
            selectedUsers = allUsers;
        } else {
            console.log('\nAbgebrochen. Beende...');
            rl.close();
            return;
        }

        console.log('\n-----------------------------------------');
        console.log(
            `Ausgewählt für Löschung: \x1b[31m${selectedUsers.length} Accounts\x1b[0m`,
        );
        selectedUsers.forEach((u) =>
            console.log(` - UID: ${u.uid} | ${u.email || 'Gast (Anonym)'}`),
        );
        console.log('-----------------------------------------');

        // 4. Sicherheitsbestätigung
        console.log(
            '\n\x1b[41m\x1b[37m%s\x1b[0m',
            ' WARNUNG: Dieser Vorgang ist absolut unwiderruflich! ',
        );
        console.log(
            'Die ausgewählten Accounts werden sowohl aus Firebase Authentication als auch aus Firestore gelöscht.',
        );

        const confirm = await askQuestion(
            '\nBitte tippe das Wort "Löschen" (oder "löschen") ein, um den Vorgang zu starten: ',
        );

        if (confirm.trim().toLowerCase() !== 'löschen') {
            console.log(
                '\x1b[31m%s\x1b[0m',
                '\nLöschvorgang abgebrochen. Falsches Bestätigungswort.',
            );
            rl.close();
            return;
        }

        // 5. Löschprozess starten
        console.log('\nStarte Löschvorgang...');
        const uids = selectedUsers.map((u) => u.uid);

        // A. Aus Firebase Auth löschen
        const deleteAuthResult = await auth.deleteUsers(uids);
        console.log(
            `-> Erfolgreich aus Firebase Auth gelöscht: ${deleteAuthResult.successCount} Accounts.`,
        );
        if (deleteAuthResult.failureCount > 0) {
            console.log(
                `-> Fehler beim Löschen aus Firebase Auth: ${deleteAuthResult.failureCount} Accounts.`,
            );
        }

        // B. Aus Firestore 'users' löschen (Batch-Delete in batches von max 500)
        let totalFirestoreDeleted = 0;
        const batchSize = 500;
        for (let i = 0; i < uids.length; i += batchSize) {
            const batch = db.batch();
            const chunk = uids.slice(i, i + batchSize);
            chunk.forEach((uid) => {
                const userDocRef = db.collection('users').doc(uid);
                batch.delete(userDocRef);
            });
            await batch.commit();
            totalFirestoreDeleted += chunk.length;
        }
        console.log(
            `-> Erfolgreich aus Firestore 'users' gelöscht: ${totalFirestoreDeleted} Dokumente.`,
        );

        console.log(
            '\n\x1b[32m%s\x1b[0m',
            `LÖSCHVORGANG ERFOLGREICH! Insgesamt ${selectedUsers.length} Accounts vollständig bereinigt.\n`,
        );
    } catch (error) {
        console.error('\nEin Fehler ist aufgetreten:', error);
    } finally {
        rl.close();
    }
}

main();
