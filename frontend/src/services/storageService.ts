import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_STORAGE_KEY = "restaurant_auth";

export const saveAuthData = async (data: string) => {
  await AsyncStorage.setItem(AUTH_STORAGE_KEY, data);
};

export const getAuthData = async () => {
  return await AsyncStorage.getItem(AUTH_STORAGE_KEY);
};

export const removeAuthData = async () => {
  await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
}; 