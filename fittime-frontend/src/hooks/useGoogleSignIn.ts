import { useCallback } from 'react';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

// Google Sign-In вимагає одноразового налаштування нативних клієнтських ID
// (webClientId для Android, iosClientId для iOS) - див. розділ README
// "Налаштування Google Sign-In".
GoogleSignin.configure({
  webClientId: 'REPLACE_WITH_WEB_CLIENT_ID.apps.googleusercontent.com',
  offlineAccess: false,
});

export function useGoogleSignIn() {
  const signIn = useCallback(async (): Promise<string | null> => {
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();

      if (response.type !== 'success' || !response.data?.idToken) {
        return null;
      }

      return response.data.idToken;
    } catch (error: any) {
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
        return null;
      }
      throw error;
    }
  }, []);

  return { signIn };
}
