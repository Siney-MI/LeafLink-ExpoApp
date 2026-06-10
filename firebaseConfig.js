import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';

// initialisierung durch @react-native-firebase automatisch über native configfiles (google-services.json / GoogleService-Info.plist)

export const auth = getAuth();
export const db = getFirestore();
