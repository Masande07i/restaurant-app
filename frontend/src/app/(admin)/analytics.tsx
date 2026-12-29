
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useAppSelector } from "../../hooks/reduxHooks";
import { api } from "../../services/api";

interface PopularFood {
  food_name: string;
  total_quantity: number | string;
}

interface SalesDay {
  date: string;
  revenue: number | string;
  paid_orders: number | string;
}

interface OrderPerformance {
  order_status: string;
  total: number | string;
}

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalFoods: number;
  popularFoods: PopularFood[];
  salesLast7Days: SalesDay[];
  orderPerformance: OrderPerformance[];
}

const emptyStats: DashboardStats = {
  totalOrders: 0,
  pendingOrders: 0,
  deliveredOrders: 0,
  totalRevenue: 0,
  totalCustomers: 0,
  totalFoods: 0,
  popularFoods: [],
  salesLast7Days: [],
  orderPerformance: [],
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function AnalyticsScreen() {
  const token = useAppSelector((state) => state.auth.token);

  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    if (!token) {
      setError("Please log in again to view analytics.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await api("/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStats({
        ...emptyStats,
        ...response.stats,
        popularFoods: response.stats?.popularFoods || [],
        salesLast7Days: response.stats?.salesLast7Days || [],
        orderPerformance: response.stats?.orderPerformance || [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load analytics."
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadAnalytics();
    }, [loadAnalytics])
  );

  const formatCurrency = (amount: number | string) => {
    return `R ${Number(amount || 0).toLocaleString("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const maxRevenue = Math.max(
    ...stats.salesLast7Days.map((day) => Number(day.revenue)),
    1
  );

  const maxQuantity = Math.max(
    ...stats.popularFoods.map((food) =>
      Number(food.total_quantity)
    ),
    1
  );

  const maxOrders = Math.max(
    ...stats.orderPerformance.map((item) => Number(item.total)),
    1
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D97745" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Unable to Load Analytics</Text>
        <Text style={styles.errorMessage}>{error}</Text>

        <Pressable style={styles.retryButton} onPress={loadAnalytics}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>Analytics</Text>
        <Text style={styles.subtitle}>
          Detailed restaurant performance and sales.
        </Text>
      </View>

      <View style={styles.revenueCard}>
        <Text style={styles.revenueLabel}>Total Revenue</Text>
        <Text style={styles.revenueValue}>
          {formatCurrency(stats.totalRevenue)}
        </Text>
        <Text style={styles.revenueDescription}>
          Revenue from paid orders
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Sales Overview</Text>

      <View style={styles.section}>
        <Text style={styles.cardTitle}>Daily Revenue</Text>
        <Text style={styles.sectionDescription}>
          Revenue from paid orders over the last 7 days.
        </Text>

        {stats.salesLast7Days.length === 0 ? (
          <Text style={styles.emptyText}>
            No sales data available yet.
          </Text>
        ) : (
          stats.salesLast7Days.map((day) => {
            const revenue = Number(day.revenue);
            const percentage = (revenue / maxRevenue) * 100;

            const date = new Date(`${day.date}T00:00:00`);
            const dayLabel = date.toLocaleDateString("en-ZA", {
              weekday: "short",
            });

            return (
              <View key={day.date} style={styles.chartItem}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartLabel}>{dayLabel}</Text>
                  <Text style={styles.chartValue}>
                    {formatCurrency(revenue)}
                  </Text>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${percentage}%` },
                    ]}
                  />
                </View>

                <Text style={styles.smallText}>
                  {Number(day.paid_orders)} paid orders
                </Text>
              </View>
            );
          })
        )}
      </View>

      <Text style={styles.sectionTitle}>Order Performance</Text>

      <View style={styles.section}>
        <Text style={styles.cardTitle}>Orders by Status</Text>
        <Text style={styles.sectionDescription}>
          Breakdown of all orders by their current status.
        </Text>

        {stats.orderPerformance.length === 0 ? (
          <Text style={styles.emptyText}>
            No order records available yet.
          </Text>
        ) : (
          stats.orderPerformance.map((item) => {
            const total = Number(item.total);
            const percentage = (total / maxOrders) * 100;

            return (
              <View key={item.order_status} style={styles.chartItem}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartLabel}>
                    {statusLabels[item.order_status] ||
                      item.order_status}
                  </Text>
                  <Text style={styles.chartValue}>{total}</Text>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${percentage}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      <Text style={styles.sectionTitle}>Popular Foods</Text>

      <View style={styles.section}>
        <Text style={styles.cardTitle}>Top 5 Best Sellers</Text>
        <Text style={styles.sectionDescription}>
          Food items ranked by quantity sold in paid orders.
        </Text>

        {stats.popularFoods.length === 0 ? (
          <Text style={styles.emptyText}>
            No paid order items available yet.
          </Text>
        ) : (
          stats.popularFoods.map((food, index) => {
            const quantity = Number(food.total_quantity);
            const percentage = (quantity / maxQuantity) * 100;

            return (
              <View
                key={`${food.food_name}-${index}`}
                style={styles.chartItem}
              >
                <View style={styles.chartHeader}>
                  <Text style={styles.chartLabel}>
                    {index + 1}. {food.food_name}
                  </Text>
                  <Text style={styles.chartValue}>
                    {quantity} sold
                  </Text>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${percentage}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      <Text style={styles.sectionTitle}>Restaurant Summary</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Total Orders</Text>
          <Text style={styles.statValue}>{stats.totalOrders}</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Pending Orders</Text>
          <Text style={styles.statValue}>{stats.pendingOrders}</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Delivered Orders</Text>
          <Text style={styles.statValue}>{stats.deliveredOrders}</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Customers</Text>
          <Text style={styles.statValue}>{stats.totalCustomers}</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Food Items</Text>
          <Text style={styles.statValue}>{stats.totalFoods}</Text>
        </View>
      </View>

      <Text style={styles.footer}>
        Analytics are retrieved from your restaurant database.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#999",
    marginTop: 12,
    fontSize: 13,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  errorTitle: {
    color: "#F5F1E8",
    fontSize: 20,
    fontWeight: "bold",
  },
  errorMessage: {
    color: "#999",
    fontSize: 13,
    textAlign: "center",
    marginTop: 10,
  },
  retryButton: {
    backgroundColor: "#D97745",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  retryButtonText: {
    color: "#121212",
    fontWeight: "bold",
  },
  header: {
    marginBottom: 22,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 13,
    marginTop: 6,
  },
  revenueCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 20,
    marginBottom: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#D97745",
  },
  revenueLabel: {
    color: "#999",
    fontSize: 13,
  },
  revenueValue: {
    color: "#D97745",
    fontSize: 27,
    fontWeight: "bold",
    marginTop: 10,
  },
  revenueDescription: {
    color: "#999",
    fontSize: 12,
    marginTop: 6,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 15,
  },
  section: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    borderRadius: 12,
    marginBottom: 25,
  },
  cardTitle: {
    color: "#F5F1E8",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 6,
  },
  sectionDescription: {
    color: "#999",
    fontSize: 12,
    marginBottom: 20,
  },
  chartItem: {
    marginBottom: 18,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  chartLabel: {
    color: "#F5F1E8",
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  chartValue: {
    color: "#D97745",
    fontSize: 12,
    fontWeight: "bold",
  },
  barBackground: {
    height: 8,
    backgroundColor: "#333",
    borderRadius: 5,
    overflow: "hidden",
  },
  barFill: {
    height: 8,
    backgroundColor: "#D97745",
    borderRadius: 5,
  },
  smallText: {
    color: "#777",
    fontSize: 11,
    marginTop: 5,
  },
  emptyText: {
    color: "#999",
    fontSize: 13,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#1E1E1E",
    width: "48%",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  statTitle: {
    color: "#999",
    fontSize: 12,
  },
  statValue: {
    color: "#F5F1E8",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 10,
  },
  footer: {
    color: "#777",
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
  },
});
