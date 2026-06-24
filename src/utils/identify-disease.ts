import FormData from 'form-data';

export async function identifyDisease(
    leafImage: string,
    //flowerImage?: string,
): Promise<string> {
    console.log('identifyDisease');
    const form = new FormData();

    form.append('organs', 'leaf');
    form.append('images', {
        uri: leafImage,
        type: 'image/jpeg', // or 'image/png'
        name: 'leaf.jpg',
    } as any);

    // flowerImage vllt später implementieren
    // if (flowerImage) {
    //     form.append('organs', 'flower');
    //     form.append('images', {
    //         uri: flowerImage,
    //         type: 'image/jpeg',
    //         name: 'flower.jpg',
    //     } as any);
    // }

    const project = 'all'; // You can choose a more specific flora, see: /docs/newfloras
    const apiKey = process.env.EXPO_PUBLIC_PLANT_NET_API_KEY;

    console.log('try sending data');
    try {
        const response = await fetch(
            `https://my-api.plantnet.org/v2/diseases/identify?include-related-images=false&no-reject=false&nb-results=10&lang=en&api-key=${apiKey}`,
            {
                method: 'post',
                body: form as any,
            },
        );

        const jsonDisease = await response.json();
        console.log('json', jsonDisease);
        console.log('json', jsonDisease.results[0].description);

        return jsonDisease.results[0].description;
    } catch (error) {
        console.error('error', error);
    }

    return '';
}
