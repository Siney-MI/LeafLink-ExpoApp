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
        '\nBitte lade den Dienstkonto-Schlüssel aus der Firebase Console herunter und lege ihn in diesen Ordner.',
    );
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

// Falls Firebase Admin noch nicht initialisiert ist
if (admin.apps.length === 0) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

const db = admin.firestore();
const auth = admin.auth();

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
        '    LEAFLINK ADVANCED DATABASE CLEANUP   ',
    );
    console.log('=========================================');
    console.log('Lade Daten zur Analyse aus Firestore und Auth...');

    try {
        // 1. Alle Collections laden für Cross-Referencing
        const usersSnapshot = await db.collection('users').get();
        const housesSnapshot = await db.collection('houses').get();
        const plantsSnapshot = await db.collection('Plants').get();
        const knownPlantsSnapshot = await db.collection('knownPlants').get();

        // Firebase Auth Benutzer laden
        let nextPageToken;
        let allAuthUsers = [];
        try {
            do {
                const listUsersResult = await auth.listUsers(
                    1000,
                    nextPageToken,
                );
                allAuthUsers = allAuthUsers.concat(listUsersResult.users);
                nextPageToken = listUsersResult.pageToken;
            } while (nextPageToken);
        } catch (authError) {
            console.log(
                '\n\x1b[33m%s\x1b[0m',
                'Warnung: Konnte Auth-Benutzer nicht laden (überprüfe Berechtigungen des Service-Accounts). Kategorie [11] wird übersprungen.',
            );
        }

        const authUserIds = new Set(allAuthUsers.map((u) => u.uid));
        const userIds = new Set(usersSnapshot.docs.map((doc) => doc.id));
        const houseIds = new Set(
            housesSnapshot.docs.map((doc) => {
                const data = doc.data();
                return data.household_id || doc.id;
            }),
        );

        // Pflanzen pro Haushalt zählen
        const housePlantsCount = {};
        plantsSnapshot.docs.forEach((doc) => {
            const plant = doc.data();
            if (plant.householdId) {
                housePlantsCount[plant.householdId] =
                    (housePlantsCount[plant.householdId] || 0) + 1;
            }
        });

        // Alle UIDs sammeln, die in mindestens einem Haushalt Mitglied sind
        const uidsInHouseholds = new Set();
        housesSnapshot.docs.forEach((doc) => {
            const house = doc.data();
            const members = house.members || [];
            members.forEach((uid) => uidsInHouseholds.add(uid));
        });

        console.log('\nAktueller Datenbank-Bestand:');
        console.log(
            `- Registrierte User-Profile in Firestore: \x1b[36m${usersSnapshot.size}\x1b[0m`,
        );
        console.log(
            `- Konten in Firebase Authentication:    \x1b[36m${allAuthUsers.length}\x1b[0m`,
        );
        console.log(
            `- Häuser / Haushalte in Firestore:        \x1b[36m${housesSnapshot.size}\x1b[0m`,
        );
        console.log(
            `- Pflanzen insgesamt in Firestore:        \x1b[36m${plantsSnapshot.size}\x1b[0m`,
        );
        console.log(
            `- Pflanzen-Bibliothek (knownPlants):      \x1b[36m${knownPlantsSnapshot.size} Spezies\x1b[0m`,
        );

        // 2. Präzise Analyse der 13 Kategorien
        const deadPlants = [];
        const playtestPlants = [];
        const corruptPlants = [];
        const orphanedPlants = [];
        const incompleteTamagotchiPlants = [];

        const emptyHouses = [];
        const userlessHouses = [];
        const plantlessHouses = [];
        const namelessHouses = [];

        const homelessUsers = [];
        const ghostUsers = []; // Firestore-Eintrag ohne Auth-Account

        const corruptLibrarySpecies = [];
        const duplicateLibrarySpecies = [];

        // --- PFLANZEN BERECHNUNGEN (1-5) ---
        plantsSnapshot.docs.forEach((doc) => {
            const plant = doc.data();
            const plantId = doc.id;
            const name = plant.Name || 'Unbekannt';
            const species = plant.Species || 'Unbekannt';

            // [1] Friedhof-Pflanzen (Tote Pflanzen)
            if (plant.Alive === false) {
                deadPlants.push({ id: plantId, name, species });
            }

            // [2] Playtest-Pflanzen
            if (
                plant.Name &&
                (plant.Name.toLowerCase().includes('playtest') ||
                    plant.Name.toLowerCase().includes('test'))
            ) {
                playtestPlants.push({ id: plantId, name, species });
            }

            // [3] Pflanzen mit fehlenden Pflichtdaten (Defekt)
            if (
                !plant.Name ||
                !plant.Species ||
                !plant.householdId ||
                plant.Days_until_watering === undefined ||
                plant.Days_until_fertilising === undefined
            ) {
                let reason = [];
                if (!plant.Name) reason.push('Kein Name');
                if (!plant.Species) reason.push('Keine Spezies');
                if (!plant.householdId) reason.push('Kein Haushalt');
                if (plant.Days_until_watering === undefined)
                    reason.push('Fehlende Gießtage');
                corruptPlants.push({
                    id: plantId,
                    name,
                    species,
                    reason: reason.join(', '),
                });
            }
            // [4] Heimatlose Pflanzen (Ohne existierenden Haushalt)
            else if (!houseIds.has(plant.householdId)) {
                orphanedPlants.push({
                    id: plantId,
                    name,
                    species,
                    houseId: plant.householdId,
                });
            }

            // [5] Pflanzen mit unvollständigem Tamagotchi-Aussehen
            const tamagotchi = plant.tamagotchi;
            if (
                !tamagotchi ||
                !tamagotchi.bodyColor ||
                !tamagotchi.potColor ||
                !tamagotchi.bodyShape ||
                !tamagotchi.leafShape ||
                !tamagotchi.potShape
            ) {
                let reason = [];
                if (!tamagotchi) reason.push('Aussehens-Objekt fehlt');
                else {
                    if (!tamagotchi.bodyColor) reason.push('Körperfarbe fehlt');
                    if (!tamagotchi.potColor) reason.push('Topffarbe fehlt');
                    if (!tamagotchi.bodyShape) reason.push('Körperform fehlt');
                    if (!tamagotchi.leafShape) reason.push('Blattform fehlt');
                    if (!tamagotchi.potShape) reason.push('Topfform fehlt');
                }
                incompleteTamagotchiPlants.push({
                    id: plantId,
                    name,
                    species,
                    reason: reason.join(', '),
                });
            }
        });

        // --- HAUSHALTE BERECHNUNGEN (6-9) ---
        housesSnapshot.docs.forEach((doc) => {
            const house = doc.data();
            const houseDocId = doc.id;
            const householdId = house.household_id || houseDocId;
            const houseName = house.household_name || 'Unbenannt';

            // [6] Haushalte komplett ohne eingetragene Mitglieder
            const members = house.members || [];
            if (members.length === 0) {
                emptyHouses.push({ id: houseDocId, name: houseName });
            }
            // [7] Haushalte mit gelöschten Bewohnern (Geisterstädte)
            else {
                const activeMembers = members.filter((uid) => userIds.has(uid));
                if (activeMembers.length === 0) {
                    userlessHouses.push({
                        id: houseDocId,
                        name: houseName,
                        membersCount: members.length,
                    });
                }
            }

            // [8] Leere Haushalte (Ohne eine einzige Pflanze)
            const plantCount = housePlantsCount[householdId] || 0;
            if (members.length > 0 && plantCount === 0) {
                plantlessHouses.push({ id: houseDocId, name: houseName });
            }

            // [9] Namenslose Haushalte
            if (!house.household_name || house.household_name.trim() === '') {
                namelessHouses.push({ id: houseDocId });
            }
        });

        // --- USER BERECHNUNGEN (10-11) ---
        usersSnapshot.docs.forEach((doc) => {
            const userDoc = doc.data();
            const userDocId = doc.id;
            const email = userDoc.email || 'Anonymer Gast';
            const username = userDoc.username || 'Kein Nickname';

            // [10] Heimatlose User-Profile (Ohne Haushalt)
            const households = userDoc.households || userDoc.householdIDs || [];
            const hasNoHouseLinks = households.length === 0;
            const notInAnyHouseMembers = !uidsInHouseholds.has(userDocId);

            if (hasNoHouseLinks && notInAnyHouseMembers) {
                homelessUsers.push({ id: userDocId, email, username });
            }

            // [11] Geister-User-Profile (Firestore ohne Firebase Auth)
            if (allAuthUsers.length > 0 && !authUserIds.has(userDocId)) {
                ghostUsers.push({ id: userDocId, email, username });
            }
        });

        // --- BIBLIOTHEK BERECHNUNGEN (12-13) ---
        const speciesGroups = {};
        knownPlantsSnapshot.docs.forEach((doc) => {
            const data = doc.data();
            const specId = doc.id;
            const specName = data.species || 'Unbenannt';

            // [12] Unvollständige Spezies in der Bibliothek
            if (
                !data.species ||
                data.days_until_watering === undefined ||
                data.days_until_fertilising === undefined
            ) {
                let reason = [];
                if (!data.species) reason.push('Keine Spezies-Bezeichnung');
                if (data.days_until_watering === undefined)
                    reason.push('Kein Gieß-Intervall');
                if (data.days_until_fertilising === undefined)
                    reason.push('Kein Dünge-Intervall');
                corruptLibrarySpecies.push({
                    id: specId,
                    name: specName,
                    reason: reason.join(', '),
                });
            }

            // Für Dubletten-Suche gruppieren
            if (data.species) {
                const specNameKey = data.species.trim().toLowerCase();
                if (!speciesGroups[specNameKey]) {
                    speciesGroups[specNameKey] = [];
                }
                speciesGroups[specNameKey].push({
                    id: specId,
                    name: data.species,
                });
            }
        });

        // [13] Doppelte Spezies (Dubletten in der Bibliothek)
        Object.keys(speciesGroups).forEach((key) => {
            const group = speciesGroups[key];
            if (group.length > 1) {
                // Behalte das erste Dokument, lösche alle weiteren Duplikate
                for (let i = 1; i < group.length; i++) {
                    duplicateLibrarySpecies.push({
                        id: group[i].id,
                        name: group[i].name,
                    });
                }
            }
        });

        console.log(
            '\n\x1b[33m%s\x1b[0m',
            '--- ANALYSE-ERGEBNISSE NACH KATEGORIEN ---',
        );
        console.log(
            `[1] Friedhof-Pflanzen (Tote Pflanzen):             \x1b[31m${deadPlants.length} Stk.\x1b[0m`,
        );
        console.log(
            `[2] Playtest-Pflanzen ("Playtest"/"Test" im Namen): \x1b[31m${playtestPlants.length} Stk.\x1b[0m`,
        );
        console.log(
            `[3] Defekte Pflanzen (Pflichtfelder fehlen):        \x1b[31m${corruptPlants.length} Stk.\x1b[0m`,
        );
        console.log(
            `[4] Heimatlose Pflanzen (Haushalt gelöscht):        \x1b[31m${orphanedPlants.length} Stk.\x1b[0m`,
        );
        console.log(
            `[5] Unvollständiges Aussehen (Tamagotchi-Fehler):   \x1b[31m${incompleteTamagotchiPlants.length} Stk.\x1b[0m`,
        );
        console.log('-------------------------------------------');
        console.log(
            `[6] Haushalte komplett ohne eingetr. Mitglieder:    \x1b[31m${emptyHouses.length} Stk.\x1b[0m`,
        );
        console.log(
            `[7] Haushalte mit gelöschten Bewohnern:             \x1b[31m${userlessHouses.length} Stk.\x1b[0m`,
        );
        console.log(
            `[8] Leere Haushalte (haben Bewohner, keine Pflanzen):\x1b[31m${plantlessHouses.length} Stk.\x1b[0m`,
        );
        console.log(
            `[9] Namenslose Haushalte:                           \x1b[31m${namelessHouses.length} Stk.\x1b[0m`,
        );
        console.log('-------------------------------------------');
        console.log(
            `[10] Heimatlose User-Profile (in keinem Haushalt):  \x1b[31m${homelessUsers.length} Stk.\x1b[0m`,
        );
        console.log(
            `[11] Geister-User-Profile (Firestore ohne Auth-Acc): \x1b[31m${ghostUsers.length} Stk.\x1b[0m`,
        );
        console.log('-------------------------------------------');
        console.log(
            `[12] Unvollständige Spezies in der Bibliothek:      \x1b[31m${corruptLibrarySpecies.length} Stk.\x1b[0m`,
        );
        console.log(
            `[13] Doppelte Spezies in der Bibliothek:            \x1b[31m${duplicateLibrarySpecies.length} Stk.\x1b[0m`,
        );
        console.log('-------------------------------------------');

        // Check if there is anything to delete
        const totalIssues =
            deadPlants.length +
            playtestPlants.length +
            corruptPlants.length +
            orphanedPlants.length +
            incompleteTamagotchiPlants.length +
            emptyHouses.length +
            userlessHouses.length +
            plantlessHouses.length +
            namelessHouses.length +
            homelessUsers.length +
            ghostUsers.length +
            corruptLibrarySpecies.length +
            duplicateLibrarySpecies.length;

        if (totalIssues === 0) {
            console.log(
                '\x1b[32m%s\x1b[0m',
                '\nSuper! Die Datenbank ist komplett sauber. Keine Fehler- oder Reste-Einträge gefunden.',
            );
            rl.close();
            return;
        }

        // Präzises Menü anzeigen
        console.log('\nWelche Bereinigung möchtest du durchführen?');
        console.log(' === PFLANZEN-BEREINIGUNG ===');
        console.log('[1] Nur tote Pflanzen (Friedhof) löschen');
        console.log('[2] Nur Playtest-Pflanzen löschen');
        console.log(
            '[3] Nur beschädigte Pflanzen (fehlende Pflichtfelder) löschen',
        );
        console.log(
            '[4] Nur Pflanzen löschen, deren Haushalt nicht mehr existiert',
        );
        console.log(
            '[5] Nur Pflanzen löschen, bei denen das Tamagotchi-Aussehen unvollständig ist',
        );
        console.log(' === HAUSHALTS-BEREINIGUNG ===');
        console.log(
            '[6] Nur Haushalte löschen, die keine Mitglieder eingetragen haben',
        );
        console.log(
            '[7] Nur Haushalte löschen, deren Mitglieder alle gelöscht wurden',
        );
        console.log('[8] Nur leere Haushalte (ohne Pflanzen) löschen');
        console.log('[9] Nur namenlose Haushalte löschen');
        console.log(' === BENUTZER-BEREINIGUNG ===');
        console.log(
            '[10] Nur User-Profile löschen, die keinem Haushalt zugeordnet sind',
        );
        console.log(
            '[11] Nur Geister-User-Profile löschen (in Firestore aber nicht in Auth)',
        );
        console.log(' === BIBLIOTHEKS-BEREINIGUNG ===');
        console.log(
            '[12] Nur unvollständige Spezies in der Bibliothek löschen',
        );
        console.log(
            '[13] Nur doppelte Spezies (Dubletten) in der Bibliothek bereinigen',
        );
        console.log(' === KOMPLETT-REINIGUNG ===');
        console.log(
            '\x1b[41m\x1b[37m%s\x1b[0m',
            '[14] ALLE oben gelisteten Reste & Fehler auf einmal bereinigen (Komplett-Reinigung)',
        );
        console.log('[15] Beenden / Abbrechen');

        const choice = await askQuestion('\nWähle eine Option (1-15): ');

        let docsToDelete = []; // Array von { coll: string, id: string, label: string }

        if (choice === '1') {
            deadPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Tote Pflanze: "${p.name}" (Spezies: ${p.species})`,
                }),
            );
        } else if (choice === '2') {
            playtestPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Playtest-Pflanze: "${p.name}" (Spezies: ${p.species})`,
                }),
            );
        } else if (choice === '3') {
            corruptPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Defekte Pflanze: "${p.name}" (Grund: ${p.reason})`,
                }),
            );
        } else if (choice === '4') {
            orphanedPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Verwaiste Pflanze: "${p.name}" (Gelöschter Haushalt-ID: ${p.houseId})`,
                }),
            );
        } else if (choice === '5') {
            incompleteTamagotchiPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Defektes Tamagotchi: "${p.name}" (Grund: ${p.reason})`,
                }),
            );
        } else if (choice === '6') {
            emptyHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Mitgliedsloser Haushalt: "${h.name}"`,
                }),
            );
        } else if (choice === '7') {
            userlessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Verwaister Haushalt: "${h.name}" (Alle ${h.membersCount} Bewohner gelöscht)`,
                }),
            );
        } else if (choice === '8') {
            plantlessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Pflanzenloser Haushalt: "${h.name}"`,
                }),
            );
        } else if (choice === '9') {
            namelessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Namensloser Haushalt (ID: ${h.id})`,
                }),
            );
        } else if (choice === '10') {
            homelessUsers.forEach((u) =>
                docsToDelete.push({
                    coll: 'users',
                    id: u.id,
                    label: `User ohne Haus: ${u.email} (${u.username})`,
                }),
            );
        } else if (choice === '11') {
            ghostUsers.forEach((u) =>
                docsToDelete.push({
                    coll: 'users',
                    id: u.id,
                    label: `Geister-User: ${u.email} (${u.username})`,
                }),
            );
        } else if (choice === '12') {
            corruptLibrarySpecies.forEach((s) =>
                docsToDelete.push({
                    coll: 'knownPlants',
                    id: s.id,
                    label: `Defekte Spezies: "${s.name}" (Grund: ${s.reason})`,
                }),
            );
        } else if (choice === '13') {
            duplicateLibrarySpecies.forEach((s) =>
                docsToDelete.push({
                    coll: 'knownPlants',
                    id: s.id,
                    label: `Spezies-Dublette: "${s.name}"`,
                }),
            );
        } else if (choice === '14') {
            deadPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Tote Pflanze: "${p.name}"`,
                }),
            );
            playtestPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Playtest-Pflanze: "${p.name}"`,
                }),
            );
            corruptPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Defekte Pflanze: "${p.name}"`,
                }),
            );
            orphanedPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Verwaiste Pflanze: "${p.name}"`,
                }),
            );
            incompleteTamagotchiPlants.forEach((p) =>
                docsToDelete.push({
                    coll: 'Plants',
                    id: p.id,
                    label: `Defektes Tamagotchi: "${p.name}"`,
                }),
            );

            emptyHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Mitgliedsloser Haushalt: "${h.name}"`,
                }),
            );
            userlessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Verwaister Haushalt: "${h.name}"`,
                }),
            );
            plantlessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Pflanzenloser Haushalt: "${h.name}"`,
                }),
            );
            namelessHouses.forEach((h) =>
                docsToDelete.push({
                    coll: 'houses',
                    id: h.id,
                    label: `Namensloser Haushalt`,
                }),
            );

            homelessUsers.forEach((u) =>
                docsToDelete.push({
                    coll: 'users',
                    id: u.id,
                    label: `User ohne Haus: ${u.email}`,
                }),
            );
            ghostUsers.forEach((u) =>
                docsToDelete.push({
                    coll: 'users',
                    id: u.id,
                    label: `Geister-User: ${u.email}`,
                }),
            );

            corruptLibrarySpecies.forEach((s) =>
                docsToDelete.push({
                    coll: 'knownPlants',
                    id: s.id,
                    label: `Defekte Spezies: "${s.name}"`,
                }),
            );
            duplicateLibrarySpecies.forEach((s) =>
                docsToDelete.push({
                    coll: 'knownPlants',
                    id: s.id,
                    label: `Spezies-Dublette: "${s.name}"`,
                }),
            );
        } else {
            console.log('\nAbgebrochen. Beende...');
            rl.close();
            return;
        }

        if (docsToDelete.length === 0) {
            console.log('\nKeine Dokumente für diese Auswahl gefunden.');
            rl.close();
            return;
        }

        console.log('\n-----------------------------------------');
        console.log(
            `Folgende \x1b[31m${docsToDelete.length} Dokumente\x1b[0m werden aus Firestore gelöscht:`,
        );
        docsToDelete.forEach((d, idx) =>
            console.log(
                ` [${idx + 1}] Collection: ${d.coll} | ID: ${d.id} | ${d.label}`,
            ),
        );
        console.log('-----------------------------------------');

        // Sicherheitsbestätigung
        console.log(
            '\n\x1b[41m\x1b[37m%s\x1b[0m',
            ' WARNUNG: Dieser Vorgang ist absolut unwiderruflich! ',
        );
        const confirm = await askQuestion(
            '\nBitte tippe das Wort "Löschen" ein, um den Löschvorgang zu starten: ',
        );

        if (confirm.trim().toLowerCase() !== 'löschen') {
            console.log(
                '\x1b[31m%s\x1b[0m',
                '\nBereinigung abgebrochen. Falsches Bestätigungswort.',
            );
            rl.close();
            return;
        }

        // Löschvorgang ausführen
        console.log('\nLösche Dokumente aus Firestore...');

        const batchSize = 500;
        let totalDeleted = 0;

        for (let i = 0; i < docsToDelete.length; i += batchSize) {
            const batch = db.batch();
            const chunk = docsToDelete.slice(i, i + batchSize);

            chunk.forEach((docToDelete) => {
                const docRef = db
                    .collection(docToDelete.coll)
                    .doc(docToDelete.id);
                batch.delete(docRef);
            });

            await batch.commit();
            totalDeleted += chunk.length;
        }

        console.log(
            '\n\x1b[32m%s\x1b[0m',
            `LÖSCHVORGANG ERFOLGREICH! ${totalDeleted} ungültige/verwaiste Dokumente gelöscht.\n`,
        );
    } catch (error) {
        console.error(
            '\nEin Fehler bei der Bereinigung ist aufgetreten:',
            error,
        );
    } finally {
        rl.close();
    }
}

main();
