import { Platform } from 'react-native';

export async function uploadImageToCloudinary(
    imageURI: string,
): Promise<string> {
    // source: https://dev.to/cathylai/uploading-photos-from-your-react-native-app-to-cloudinary-with-expo-3bck
    try {
        const data = new FormData();

        const filename = imageURI.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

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
