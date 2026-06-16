import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  AUTH_TOKEN: '@nothfouth/auth_token',
  USER_DATA: '@nothfouth/user_data',
  HAS_SEEN_INTRO: '@nothfouth/has_seen_intro',
};

export const storage = {
  // Auth Token
  setToken: async (token: string) => {
    await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
  },
  getToken: async (): Promise<string | null> => {
    return await AsyncStorage.getItem(KEYS.AUTH_TOKEN);
  },
  removeToken: async () => {
    await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
  },

  // User Data
  setUser: async (user: object) => {
    await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(user));
  },
  getUser: async (): Promise<object | null> => {
    const data = await AsyncStorage.getItem(KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
  },
  removeUser: async () => {
    await AsyncStorage.removeItem(KEYS.USER_DATA);
  },

  // Intro Flag
  setHasSeenIntro: async () => {
    await AsyncStorage.setItem(KEYS.HAS_SEEN_INTRO, 'true');
  },
  getHasSeenIntro: async (): Promise<boolean> => {
    const val = await AsyncStorage.getItem(KEYS.HAS_SEEN_INTRO);
    return val === 'true';
  },

  // Clear all app data
  clearAll: async () => {
    const keys = Object.values(KEYS);
    await Promise.all(keys.map(key => AsyncStorage.removeItem(key)));
  },
};
