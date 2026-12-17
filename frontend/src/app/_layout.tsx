
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { useFonts } from "expo-font";
import { Ionicons } from "@expo/vector-icons";

import { store } from "../store/store";
import AuthProvider from "../components/layout/AuthProvider";

export default function RootLayout() {
  const [fontsLoaded] = useFonts(Ionicons.font);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Provider store={store}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </Provider>
  );
}
