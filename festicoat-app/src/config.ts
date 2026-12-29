import Constants from 'expo-constants';

export const API_URL: string = (Constants.expoConfig?.extra?.apiUrl as string) ?? '';
export const EAS_PROJECT_ID: string | undefined = Constants.expoConfig?.extra?.eas?.projectId;
// Premier jour du festival : vendredi 4 juin 2027, ouverture 16h45 (heure de Paris, UTC+2)
export const FESTIVAL_START = new Date('2027-06-04T16:45:00+02:00');
