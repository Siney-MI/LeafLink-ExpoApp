export default async function getPerenualWateringInformation(
    plantName: string,
): Promise<string> {
    const apiKey = process.env.EXPO_PUBLIC_PERENUAL_API_KEY;

    if (!apiKey) {
        console.log(`Perenual-API-key not found`);
        return '';
    }

    let requestOptions = {
        method: '',
        redirect: 'follow',
    };
    let resultString: string = '';
    // checken, ob die API die Pflanze hat. Und die ID zur Pflanze rausfinden
    await fetch(
        `https://perenual.com/api/v2/species-list?key=${apiKey}&q=${plantName}`,
        requestOptions as any,
    )
        .then((response) => response.text())
        .then((result) => (resultString = result))
        .catch((error) => {
            resultString = '';
        });
    //console.log(`ResultString: ${resultString}`);
    if (resultString === '') {
        return '';
    }
    //console.log(`Result1: ${resultString}`);
    const resultJson = JSON.parse(resultString);

    if (!resultJson.data || resultJson.data.length === 0) {
        console.log('Keine Pflanze gefunden.');
        return '';
    }

    const plantID = resultJson.data[0].id;
    console.log(`PlantID: ${plantID}`);

    // Wir haben in unserem free-plant nur Zugriff auf die ersten 3000 pflanzen
    if (plantID > 3000) {
        return '';
    }

    let resultString2: string = '';
    await fetch(
        `https://perenual.com/api/v2/species/details/${plantID}?key=${apiKey}`,
        requestOptions as any,
    )
        .then((response) => response.text())
        .then((result) => (resultString2 = result))
        .catch((error) => console.log('error', error));

    //console.log(`ResultString2: ${resultString2}`);
    const resultJson2 = JSON.parse(resultString2);
    let daysUntilWatering: string =
        resultJson2.watering_general_benchmark.value;

    daysUntilWatering = daysUntilWatering.substring(0, 1);
    // console.log(`Water in ${daysUntilWatering} days.`);
    return daysUntilWatering;
}
