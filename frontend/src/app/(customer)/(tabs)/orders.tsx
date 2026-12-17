
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { useAppSelector } from "../../../hooks/reduxHooks";
import { getCustomerOrders, Order } from "../../../services/orderService";

export default function OrdersScreen() {
  const { token, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }

    try {
      setError("");

      const response = await getCustomerOrders(token);
      setOrders(response.orders || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your orders."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated && token) {
      loadOrders();
    } else {
      setOrders([]);
      setIsLoading(false);
    }
  }, [isAuthenticated, token, loadOrders]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadOrders();
  };

  const formatPrice = (price: number | string) => {
    return `R ${Number(price).toFixed(2)}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status: string) => {
    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "delivered":
      case "confirmed":
        return "#4CAF50";
      case "pending":
      case "preparing":
      case "ready":
      case "out_for_delivery":
        return "#D97745";
      case "failed":
      case "cancelled":
        return "#E05252";
      default:
        return "#999";
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Ionicons name="receipt-outline" size={65} color="#D97745" />

        <Text style={styles.title}>Your Orders</Text>

        <Text style={styles.description}>
          Please log in to view your order history.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.primaryButtonText}>Login</Text>
        </Pressable>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#D97745" />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Orders</Text>
          <Text style={styles.subtitle}>
            Keep track of your food orders.
          </Text>
        </View>

        <Pressable onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh-outline" size={23} color="#F5F1E8" />
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable onPress={handleRefresh}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={65} color="#666" />

          <Text style={styles.emptyTitle}>No orders yet</Text>

          <Text style={styles.description}>
            Your orders will appear here once you place an order.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() =>
              router.replace("/(customer)/(tabs)/home")
            }
          >
            <Text style={styles.primaryButtonText}>Explore Menu</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#D97745"
              colors={["#D97745"]}
            />
          }
        >
          <Text style={styles.orderCount}>
            {orders.length} {orders.length === 1 ? "Order" : "Orders"}
          </Text>

          {orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View style={styles.orderIcon}>
                  <Ionicons
                    name="receipt-outline"
                    size={23}
                    color="#D97745"
                  />
                </View>

                <View style={styles.orderInfo}>
                  <Text style={styles.orderNumber}>
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </Text>

                  <Text style={styles.orderDate}>
                    {formatDate(order.created_at)}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.statusRow}>
                <Text style={styles.label}>Order Status</Text>

                <Text
                  style={[
                    styles.status,
                    { color: getStatusColor(order.order_status) },
                  ]}
                >
                  {formatStatus(order.order_status)}
                </Text>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.label}>Payment</Text>

                <Text
                  style={[
                    styles.status,
                    { color: getStatusColor(order.payment_status) },
                  ]}
                >
                  {formatStatus(order.payment_status)}
                </Text>
              </View>

              <View style={styles.addressContainer}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color="#999"
                />

                <Text style={styles.address}>
                  {order.delivery_address}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>

                <Text style={styles.total}>
                  {formatPrice(order.total)}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
    paddingTop: 55,
  },
  center: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 26,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 14,
    marginTop: 6,
  },
  refreshButton: {
    backgroundColor: "#252525",
    padding: 11,
    borderRadius: 12,
  },
  list: {
    paddingBottom: 30,
  },
  orderCount: {
    color: "#999",
    fontSize: 14,
    marginBottom: 14,
  },
  orderCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 15,
    padding: 17,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#303030",
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderIcon: {
    width: 45,
    height: 45,
    backgroundColor: "#30251F",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    color: "#F5F1E8",
    fontSize: 15,
    fontWeight: "bold",
  },
  orderDate: {
    color: "#999",
    fontSize: 12,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 15,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  label: {
    color: "#999",
    fontSize: 13,
  },
  status: {
    fontSize: 13,
    fontWeight: "600",
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 3,
  },
  address: {
    color: "#CCC",
    fontSize: 13,
    flex: 1,
    marginLeft: 8,
    lineHeight: 19,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: "#F5F1E8",
    fontSize: 15,
    fontWeight: "600",
  },
  total: {
    color: "#D97745",
    fontSize: 18,
    fontWeight: "bold",
  },
  loadingText: {
    color: "#999",
    marginTop: 15,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: "#F5F1E8",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 18,
  },
  description: {
    color: "#999",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 22,
  },
  primaryButton: {
    backgroundColor: "#D97745",
    paddingVertical: 13,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: "#121212",
    fontSize: 15,
    fontWeight: "bold",
  },
  errorContainer: {
    backgroundColor: "#2A1B1B",
    padding: 18,
    borderRadius: 12,
  },
  errorText: {
    color: "#E05252",
    fontSize: 14,
  },
  retryText: {
    color: "#D97745",
    fontWeight: "bold",
    marginTop: 12,
  },
});
