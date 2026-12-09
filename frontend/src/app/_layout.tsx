import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../store/store";
import AuthProvider from "../components/layout/AuthProvider";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </Provider>
  );
}