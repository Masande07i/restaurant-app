
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { getDashboardStats } from "../../services/adminService";
import type { AdminDashboardStats } from "../../types/admin";

const formatCurrency = (value: number | string) => {
  return Number(value || 0).toLocaleString("en-ZA", {
    style: "currency",
    currency: "ZAR",
  });
};

const DashboardScreen = () => {
  const token = useSelector((state: RootState) => state.auth.token);

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!token) {
      setError("You need to log in as an admin to view this dashboard.");
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }

    try {
      setError("");

      const response = await getDashboardStats(token);
      setStats(response.stats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard statistics."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDashboard();
  };

  const statCards = stats
    ? [
        {
          title: "Total Orders",
          value: stats.totalOrders,
          icon: "receipt-outline" as const,
        },
        {
          title: "Pending Orders",
          value: stats.pendingOrders,
          icon: "time-outline" as const,
        },
        {
          title: "Delivered Orders",
          value: stats.deliveredOrders,
          icon: "checkmark-circle-outline" as const,
        },
        {
          title: "Total Revenue",
          value: formatCurrency(stats.totalRevenue),
          icon: "wallet-outline" as const,
        },
        {
          title: "Customers",
          value: stats.totalCustomers,
          icon: "people-outline" as const,
        },
        {
          title: "Food Items",
          value: stats.totalFoods,
          icon: "fast-food-outline" as const,
        },
      ]
    : [];

  const popularFoods = stats?.popularFoods ?? [];

  const maxQuantity = Math.max(
    ...popularFoods.map((food) => Number(food.total_quantity)),
    1
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#D97745" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (error && !stats) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          size={45}
          color="#D97745"
        />

        <Text style={styles.errorText}>{error}</Text>

        <Pressable style={styles.retryButton} onPress={loadDashboard}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor="#D97745"
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Dashboard</Text>
          <Text style={styles.subtitle}>
            Restaurant overview
          </Text>
        </View>

        <Pressable onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh-outline" size={23} color="#D97745" />
        </Pressable>
      </View>

      {error ? (
        <Text style={styles.warningText}>{error}</Text>
      ) : null}

      <View style={styles.statsGrid}>
        {statCards.map((item) => (
          <View key={item.title} style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name={item.icon} size={23} color="#D97745" />
            </View>

            <Text style={styles.statValue}>
              {item.title === "Total Revenue"
                ? item.value
                : Number(item.value || 0).toLocaleString("en-ZA")}
            </Text>

            <Text style={styles.statTitle}>{item.title}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Food Items</Text>
        <Text style={styles.sectionSubtitle}>
          Based on quantities sold
        </Text>

        {popularFoods.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="fast-food-outline"
              size={32}
              color="#999"
            />
            <Text style={styles.emptyText}>
              No food sales data available yet.
            </Text>
          </View>
        ) : (
          popularFoods.map((food, index) => {
            const quantity = Number(food.total_quantity || 0);
            const percentage = (quantity / maxQuantity) * 100;

            return (
              <View key={`${food.food_name}-${index}`} style={styles.foodRow}>
                <View style={styles.foodDetails}>
                  <Text style={styles.foodName}>
                    {food.food_name}
                  </Text>

                  <Text style={styles.foodQuantity}>
                    {quantity} sold
                  </Text>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.bar,
                      { width: `${percentage}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  center: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  loadingText: {
    color: "#F5F1E8",
    marginTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 27,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 14,
    marginTop: 5,
  },
  refreshButton: {
    backgroundColor: "#292929",
    padding: 11,
    borderRadius: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  statCard: {
    backgroundColor: "#1E1E1E",
    width: "48%",
    padding: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#303030",
  },
  statIcon: {
    backgroundColor: "#33251F",
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  statValue: {
    color: "#F5F1E8",
    fontSize: 19,
    fontWeight: "bold",
  },
  statTitle: {
    color: "#999",
    fontSize: 12,
    marginTop: 6,
  },
  section: {
    marginTop: 30,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 19,
    fontWeight: "bold",
  },
  sectionSubtitle: {
    color: "#999",
    fontSize: 13,
    marginTop: 5,
    marginBottom: 18,
  },
  foodRow: {
    backgroundColor: "#1E1E1E",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  foodDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  foodName: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  foodQuantity: {
    color: "#D97745",
    fontSize: 13,
    marginLeft: 10,
  },
  barBackground: {
    height: 7,
    backgroundColor: "#383838",
    borderRadius: 10,
    overflow: "hidden",
  },
  bar: {
    height: 7,
    backgroundColor: "#D97745",
    borderRadius: 10,
  },
  emptyCard: {
    backgroundColor: "#1E1E1E",
    padding: 25,
    borderRadius: 12,
    alignItems: "center",
  },
  emptyText: {
    color: "#999",
    marginTop: 10,
    textAlign: "center",
  },
  errorText: {
    color: "#F5F1E8",
    textAlign: "center",
    marginTop: 15,
    marginBottom: 20,
  },
  warningText: {
    color: "#D97745",
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: "#D97745",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: "#121212",
    fontWeight: "bold",
  },
});
