import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppSelector } from "../hooks/reduxHooks";

export default function Index() {
  const router = useRouter();

  const { isAuthenticated, isInitializing, user } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitializing) return;

    if (isAuthenticated && user?.role === "admin") {
      router.replace("/(admin)");
    } else {
      router.replace("/(customer)/(tabs)/home");
    }
  }, [isAuthenticated, isInitializing, user, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#D97745" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
  },
});
