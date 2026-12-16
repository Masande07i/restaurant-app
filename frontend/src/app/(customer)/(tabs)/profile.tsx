
import { useEffect } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { logout } from "../../../store/features/authSlice";
import { removeAuthData } from "../../../services/storageService";

export default function ProfileScreen() {
  const { user, isAuthenticated, isInitializing } = useAppSelector(
    (state) => state.auth
  );

  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.replace("/(auth)/login");
    }
  }, [isInitializing, isAuthenticated, router]);

  const handleLogout = async () => {
    await removeAuthData();
    dispatch(logout());
    router.replace("/(customer)/home");
  };

  if (isInitializing || !isAuthenticated) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#D97745" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Profile</Text>

      <View style={styles.profileCard}>
        <Text style={styles.label}>First Name</Text>
        <Text style={styles.value}>{user?.first_name}</Text>

        <Text style={styles.label}>Surname</Text>
        <Text style={styles.value}>{user?.surname}</Text>

        <Text style={styles.label}>Email Address</Text>
        <Text style={styles.value}>{user?.email}</Text>

        <Text style={styles.label}>Contact Number</Text>
        <Text style={styles.value}>{user?.contact_number}</Text>

        <Text style={styles.label}>Address</Text>
        <Text style={styles.value}>{user?.address}</Text>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 25,
  },
  profileCard: {
    backgroundColor: "#1E1E1E",
    padding: 20,
    borderRadius: 12,
  },
  label: {
    color: "#999",
    fontSize: 13,
    marginBottom: 6,
  },
  value: {
    color: "#F5F1E8",
    fontSize: 16,
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: "#D97745",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
