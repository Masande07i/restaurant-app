
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppSelector } from "../../../hooks/reduxHooks";
import {
  getAdminOrders,
  updateAdminOrderStatus,
} from "../../../services/orderService";
import type {
  Order,
  OrderStatus,
} from "../../../services/orderService";

const orderStatuses: OrderStatus[] = [
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function OrdersScreen() {
  const token = useAppSelector((state) => state.auth.token);

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const isOrderLocked = (order: Order) => {
    const orderDate = new Date(order.created_at);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    orderDate.setHours(0, 0, 0, 0);

    const isPastDate = orderDate.getTime() < today.getTime();

    return (
      isPastDate &&
      (order.order_status === "confirmed" ||
        order.order_status === "delivered")
    );
  };

  const loadOrders = useCallback(async () => {
    if (!token) {
      setError("Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await getAdminOrders(token);
      setOrders(response.orders);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load orders."
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const handleStatusUpdate = async (status: OrderStatus) => {
    if (!token || !selectedOrder) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    if (isOrderLocked(selectedOrder)) {
      Alert.alert(
        "Order locked",
        "This order can no longer be updated because its date has passed."
      );
      setSelectedOrder(null);
      return;
    }

    try {
      setIsUpdating(true);

      await updateAdminOrderStatus(
        selectedOrder.id,
        status,
        token
      );

      setSelectedOrder(null);
      await loadOrders();
    } catch (error) {
      Alert.alert(
        "Unable to update order",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
      case "delivered":
        return styles.successStatus;
      case "preparing":
      case "ready":
        return styles.progressStatus;
      case "out_for_delivery":
        return styles.deliveryStatus;
      case "cancelled":
        return styles.cancelledStatus;
      default:
        return styles.pendingStatus;
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderInfo}>
        <Text style={styles.orderNumber}>
          Order #{item.id.slice(0, 8)}
        </Text>

        <Text style={styles.customerName}>
          {item.first_name
            ? `${item.first_name} ${item.surname || ""}`
            : "Customer"}
        </Text>

        {item.email ? (
          <Text style={styles.customerDetail}>{item.email}</Text>
        ) : null}

        {item.contact_number ? (
          <Text style={styles.customerDetail}>
            {item.contact_number}
          </Text>
        ) : null}

        <Text style={styles.date}>
          {new Date(item.created_at).toLocaleString()}
        </Text>

        <Text style={styles.total}>
          R{Number(item.total).toFixed(2)}
        </Text>

        <View style={styles.statusContainer}>
          <View>
            <Text style={styles.statusLabel}>Payment</Text>
            <Text style={styles.paymentStatus}>
              {item.payment_status.replace(/_/g, " ")}
            </Text>
          </View>

          <View>
            <Text style={styles.statusLabel}>Order status</Text>
            <Text style={[styles.status, getStatusStyle(item.order_status)]}>
              {item.order_status.replace(/_/g, " ")}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.iconButton}
          onPress={() => {
            if (isOrderLocked(item)) {
              Alert.alert(
                "Order locked",
                "This order can no longer be updated because its date has passed."
              );
              return;
            }

            setSelectedOrder(item);
          }}
          disabled={isUpdating}
        >
          <Ionicons
            name="create-outline"
            size={22}
            color="#D97745"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Order Management</Text>
          <Text style={styles.subtitle}>
            View and manage customer orders.
          </Text>
        </View>
      </View>

      {isLoading && orders.length === 0 ? (
        <ActivityIndicator
          size="large"
          color="#D97745"
          style={styles.loader}
        />
      ) : error && orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadOrders}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          refreshing={isLoading}
          onRefresh={loadOrders}
          contentContainerStyle={
            orders.length === 0 ? styles.emptyList : styles.list
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="receipt-outline"
                size={45}
                color="#777"
              />
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptyText}>
                Customer orders will appear here.
              </Text>
            </View>
          }
        />
      )}

      <Modal
        visible={selectedOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isUpdating) {
            setSelectedOrder(null);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Update order status
              </Text>

              <Pressable
                onPress={() => setSelectedOrder(null)}
                disabled={isUpdating}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color="#F5F1E8"
                />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle}>
              Select the new status for this order.
            </Text>

            {orderStatuses.map((status) => (
              <Pressable
                key={status}
                style={styles.statusOption}
                onPress={() => handleStatusUpdate(status)}
                disabled={isUpdating}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    selectedOrder?.order_status === status &&
                      getStatusStyle(status),
                  ]}
                >
                  {status.replace(/_/g, " ")}
                </Text>

                {selectedOrder?.order_status === status && (
                  <Ionicons
                    name="checkmark"
                    size={20}
                    color="#D97745"
                  />
                )}
              </Pressable>
            ))}

            {isUpdating && (
              <ActivityIndicator
                size="small"
                color="#D97745"
                style={styles.modalLoader}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
  },
  header: {
    marginBottom: 25,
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
  list: {
    paddingBottom: 30,
  },
  orderCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  orderInfo: {
    flex: 1,
    marginRight: 8,
  },
  orderNumber: {
    color: "#D97745",
    fontSize: 14,
    fontWeight: "bold",
  },
  customerName: {
    color: "#F5F1E8",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 8,
  },
  customerDetail: {
    color: "#999",
    fontSize: 12,
    marginTop: 4,
  },
  date: {
    color: "#999",
    fontSize: 11,
    marginTop: 8,
  },
  total: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 10,
  },
  statusContainer: {
    flexDirection: "row",
    gap: 25,
    marginTop: 12,
  },
  statusLabel: {
    color: "#777",
    fontSize: 11,
    marginBottom: 4,
  },
  paymentStatus: {
    color: "#F5F1E8",
    fontSize: 12,
    textTransform: "capitalize",
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  successStatus: {
    color: "#75C995",
  },
  progressStatus: {
    color: "#D97745",
  },
  deliveryStatus: {
    color: "#F5F1E8",
  },
  cancelledStatus: {
    color: "#E05A5A",
  },
  pendingStatus: {
    color: "#E09A68",
  },
  actions: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    padding: 8,
  },
  loader: {
    marginTop: 60,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  emptyTitle: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 15,
  },
  emptyText: {
    color: "#999",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },
  errorText: {
    color: "#E05A5A",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#D97745",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  retryText: {
    color: "#121212",
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: {
    color: "#F5F1E8",
    fontSize: 18,
    fontWeight: "bold",
  },
  modalSubtitle: {
    color: "#999",
    fontSize: 13,
    marginBottom: 15,
  },
  statusOption: {
    backgroundColor: "#121212",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusOptionText: {
    color: "#F5F1E8",
    fontSize: 14,
    textTransform: "capitalize",
  },
  modalLoader: {
    marginTop: 10,
  },
});
