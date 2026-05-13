export default async function getPerenualWateringInformation(
    plantName: string,
): Promise<string> {
    const apiKey = process.env.EXPO_PUBLIC_PERENUAL_API_KEY;
    var requestOptions = {
        method: '',
        redirect: 'follow',
    };
    var resultString: string = '';
    // checken, ob die API die Pflanze hat. Und die ID zur Pflanze rausfinden
    await fetch(
        `https://perenual.com/api/v2/species-list?key=${apiKey}&q=${plantName}`,
        requestOptions as any,
    )
        .then((response) => response.text())
        .then((result) => (resultString = result))
        .catch((error) => console.log('error', error));

    if (resultString === '') {
        return '';
    }
    //console.log(`Result1: ${resultString}`);
    const resultJson = JSON.parse(resultString);

    const plantID = resultJson.data[0].id;
    console.log(`PlantID: ${plantID}`);

    // Wir haben in unserem free-plant nur Zugriff auf die ersten 3000 pflanzen
    if (plantID > 3000) {
        return '';
    }

    var resultString2: string = '';
    await fetch(
        `https://perenual.com/api/v2/species/details/${plantID}?key=${apiKey}`,
        requestOptions as any,
    )
        .then((response) => response.text())
        .then((result) => (resultString2 = result))
        .catch((error) => console.log('error', error));

    //console.log(`ResultString2: ${resultString2}`);
    const resultJson2 = JSON.parse(resultString2);
    var daysUntilWatering: string =
        resultJson2.watering_general_benchmark.value;

    daysUntilWatering = daysUntilWatering.substring(0, 1)
    // console.log(`Water in ${daysUntilWatering} days.`);
    return daysUntilWatering;
}
