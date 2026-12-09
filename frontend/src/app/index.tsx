import { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAppSelector } from "../hooks/reduxHooks";

export default function Index() {
  const router = useRouter();

  const { isAuthenticated, isInitializing, user } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitializing || !isAuthenticated) return;

    if (user?.role === "admin") {
      router.replace("/(admin)");
    } else {
      router.replace("/(customer)");
    }
  }, [isAuthenticated, isInitializing, user, router]);

  if (isInitializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#D97745" />
      </View>
    );
  }

  if (isAuthenticated) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#D97745" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>Restaurant App</Text>

        <Text style={styles.heading}>
          Delicious food,{"\n"}delivered to you.
        </Text>

        <Text style={styles.subtitle}>
          Discover your favourite meals and order with ease.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/(auth)/register")}
        >
          <Text style={styles.secondaryButtonText}>Create Account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    padding: 25,
  },
  content: {
    width: "100%",
  },
  logo: {
    color: "#D97745",
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 55,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 36,
    fontWeight: "bold",
    lineHeight: 45,
  },
  subtitle: {
    color: "#999",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 15,
    marginBottom: 40,
  },
  primaryButton: {
    backgroundColor: "#D97745",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#121212",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#D97745",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  secondaryButtonText: {
    color: "#D97745",
    fontSize: 16,
    fontWeight: "bold",
  },
});
