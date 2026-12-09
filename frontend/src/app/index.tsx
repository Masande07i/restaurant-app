import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppSelector } from "../hooks/reduxHooks";

export default function Index() {
  const router = useRouter();

  const { isAuthenticated, isInitializing, user } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitializing) return;

    if (!isAuthenticated) {
      router.replace("/(auth)/login");
    } else if (user?.role === "admin") {
      router.replace("/(admin)");
    } else {
       router.replace("/(customer)");
    }
  }, [isAuthenticated, isInitializing, user, router]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}