import { Platform } from 'react-native';

export async function uploadImageToCloudinary(
    imageURI: string,
): Promise<string> {
    // source: https://dev.to/cathylai/uploading-photos-from-your-react-native-app-to-cloudinary-with-expo-3bck
    try {
        const data = new FormData();

        //// Filename und Type herrausfinden, um sie beim POST zu übergeben
        // file:///data/user/0/com.leaflink/cache/ImagePicker/feed78e5-ffb6-46db-a8d0-bf46fb4bcfb7.jpeg --> feed78e5-ffb6-46db-a8d0-bf46fb4bcfb7.jpeg
        const filename = imageURI.split('/').pop() || 'photo.jpg';

        // schaut nach, ob in dem Filename eine Endung vorhanden ist und speichert sie: feed78e5-ffb6-46db-a8d0-bf46fb4bcfb7.jpeg --> .jpeg
        const match = /\.(\w+)$/.exec(filename);

        // in match[1] steht die Endung ohne '.', also jpeg
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        // für IOS muss die URI etwas anders aussehen
        data.append('file', {
            uri:
                Platform.OS === 'ios'
                    ? imageURI.replace('file://', '')
                    : imageURI,
            name: filename,
            type: type,
        } as any);

        data.append('upload_preset', 'plantsUpload');
        // optional: specify a folder to keep uploads organized
        data.append('folder', 'plants');

        const response = await fetch(
            'https://api.cloudinary.com/v1_1/leaflinkbht/image/upload',
            {
                method: 'POST',
                body: data,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
        );

        const json = await response.json();

        if (!response.ok) {
            throw new Error(
                json.error?.message || 'Something went wrong during upload',
            );
        }

        console.log('Upload worked. Result:', json);
        console.log('URL:', json.secure_url);
        // Alert.alert('Uploaded!', json.secure_url);

        return json.secure_url;
    } catch (err: any) {
        console.error('Upload failed:', err);
        // Alert.alert('Error', err.message);
    }
    return '';
}

export async function fetchImageFromCloudinary(url: string) {
    const response = await fetch(
        url,
    );
}
