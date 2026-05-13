import FormData from 'form-data';

export async function identifyPlant(
    leafImage: string,
    flowerImage?: string,
): Promise<string> {
    const form = new FormData();

    form.append('organs', 'leaf');
    form.append('images', {
        uri: leafImage,
        type: 'image/jpeg', // or 'image/png'
        name: 'leaf.jpg',
    } as any);

    if (flowerImage) {
        form.append('organs', 'flower');
        form.append('images', {
            uri: flowerImage,
            type: 'image/jpeg',
            name: 'flower.jpg',
        } as any);
    }

    const project = 'all'; // You can choose a more specific flora, see: /docs/newfloras
    const apiKey = process.env.EXPO_PUBLIC_PLANT_NET_API_KEY;

    try {
        const response = await fetch(
            `https://my-api.plantnet.org/v2/identify/${project}?api-key=${apiKey}`,
            {
                method: 'post',
                body: form as any,
            },
        );

        console.log('status', response.status); // should be: 200

        const jsonPlant = await response.json();
        console.log('json', jsonPlant);
        console.log('json', jsonPlant.bestMatch);

        return jsonPlant.bestMatch;
    } catch (error) {
        console.error('error', error);
    }

    return '';
}
