
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useCallback, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import {
  fetchCart,
  changeCartItemQuantity,
  deleteCartItem,
  emptyCart,
} from "../../../store/features/cartSlice";

const ORANGE = "#D97745";

export default function CartScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { cart, isLoading, isUpdating, error } = useAppSelector(
    (state) => state.cart
  );

  const { token, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const loadCart = useCallback(() => {
    if (isAuthenticated && token) {
      dispatch(fetchCart(token));
    }
  }, [dispatch, isAuthenticated, token]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const formatPrice = (price: number) =>
    `R ${Number(price).toFixed(2)}`;

  const handleQuantityChange = (itemId: string, quantity: number) => {
    if (!token || quantity < 1) return;

    dispatch(
      changeCartItemQuantity({
        itemId,
        quantity,
        token,
      })
    );
  };

  const handleRemoveItem = (itemId: string) => {
    if (!token) return;

    Alert.alert("Remove item", "Are you sure you want to remove this item?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          dispatch(deleteCartItem({ itemId, token }));
        },
      },
    ]);
  };

  const handleClearCart = () => {
    if (!token) return;

    Alert.alert("Clear cart", "Remove all items from your cart?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => dispatch(emptyCart(token)),
      },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="lock-closed-outline" size={55} color={ORANGE} />
        <Text style={styles.emptyTitle}>Login to view your cart</Text>
        <Text style={styles.subtitle}>
          Sign in to add items and manage your cart.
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

  if (isLoading && !cart) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={ORANGE} />
        <Text style={styles.subtitle}>Loading your cart...</Text>
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="cart-outline" size={75} color="#777" />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.subtitle}>
          Looks like you haven't added anything yet.
        </Text>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.replace("/(customer)/(tabs)/home")}
        >
          <Text style={styles.primaryButtonText}>Explore menu</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Cart</Text>
          <Text style={styles.subtitle}>
            {cart.items.length} {cart.items.length === 1 ? "item" : "items"}
          </Text>
        </View>

        <Pressable onPress={handleClearCart} disabled={isUpdating}>
          <Text style={styles.clearText}>Clear all</Text>
        </Pressable>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {cart.items.map((item) => {
          const customizationTotal = (item.customizations || []).reduce(
            (sum, option) => sum + Number(option.additional_price || 0),
            0
          );

          const unitPrice = Number(item.price) + customizationTotal;
          const itemTotal = unitPrice * item.quantity;

          return (
            <View key={item.id} style={styles.itemCard}>
              {item.image_url ? (
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.foodImage}
                />
              ) : (
                <View style={[styles.foodImage, styles.imagePlaceholder]}>
                  <Ionicons
                    name="restaurant-outline"
                    size={30}
                    color="#888"
                  />
                </View>
              )}

              <View style={styles.itemDetails}>
                <Text style={styles.foodName}>{item.name}</Text>

                <Text style={styles.foodPrice}>
                  {formatPrice(Number(item.price))}
                </Text>

                {item.customizations?.map((option) => (
                  <Text key={option.id} style={styles.customizationText}>
                    + {option.name} ({formatPrice(Number(option.additional_price))})
                  </Text>
                ))}

                <View style={styles.itemBottom}>
                  <View style={styles.quantityControls}>
                    <Pressable
                      style={styles.quantityButton}
                      disabled={isUpdating || item.quantity <= 1}
                      onPress={() =>
                        handleQuantityChange(item.id, item.quantity - 1)
                      }
                    >
                      <Ionicons name="remove" size={18} color="#F5F1E8" />
                    </Pressable>

                    <Text style={styles.quantityText}>{item.quantity}</Text>

                    <Pressable
                      style={styles.quantityButton}
                      disabled={isUpdating}
                      onPress={() =>
                        handleQuantityChange(item.id, item.quantity + 1)
                      }
                    >
                      <Ionicons name="add" size={18} color="#F5F1E8" />
                    </Pressable>
                  </View>

                  <Text style={styles.itemTotal}>
                    {formatPrice(itemTotal)}
                  </Text>
                </View>
              </View>

              <Pressable
                style={styles.removeButton}
                disabled={isUpdating}
                onPress={() => handleRemoveItem(item.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#E57373" />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>
            {formatPrice(Number(cart.total))}
          </Text>
        </View>

        <Pressable
          style={[
            styles.checkoutButton,
            isUpdating && styles.disabledButton,
          ]}
          disabled={isUpdating}
         onPress={() => Alert.alert("Checkout", "Checkout screen is coming next.")}
        >
          <Text style={styles.checkoutText}>Proceed to checkout</Text>
          <Ionicons name="arrow-forward" size={20} color="#121212" />
        </Pressable>
      </View>

      {isUpdating && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={ORANGE} size="small" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 20,
    paddingTop: 55,
  },
  centerContainer: {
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
    marginBottom: 22,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 26,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 14,
    marginTop: 7,
    textAlign: "center",
  },
  clearText: {
    color: ORANGE,
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 20,
  },
  itemCard: {
    flexDirection: "row",
    backgroundColor: "#1C1C1C",
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    gap: 12,
  },
  foodImage: {
    width: 90,
    height: 100,
    borderRadius: 10,
    backgroundColor: "#292929",
  },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  itemDetails: {
    flex: 1,
  },
  foodName: {
    color: "#F5F1E8",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  foodPrice: {
    color: ORANGE,
    fontSize: 14,
    fontWeight: "600",
  },
  customizationText: {
    color: "#999",
    fontSize: 12,
    marginTop: 4,
  },
  itemBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quantityButton: {
    width: 27,
    height: 27,
    borderRadius: 8,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
  },
  itemTotal: {
    color: "#F5F1E8",
    fontWeight: "bold",
  },
  removeButton: {
    padding: 5,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#333",
    paddingTop: 18,
    paddingBottom: 25,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  totalLabel: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "600",
  },
  totalPrice: {
    color: ORANGE,
    fontSize: 20,
    fontWeight: "bold",
  },
  checkoutButton: {
    backgroundColor: ORANGE,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  checkoutText: {
    color: "#121212",
    fontSize: 16,
    fontWeight: "bold",
  },
  primaryButton: {
    backgroundColor: ORANGE,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 22,
  },
  primaryButtonText: {
    color: "#121212",
    fontWeight: "bold",
  },
  emptyTitle: {
    color: "#F5F1E8",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 18,
    textAlign: "center",
  },
  errorText: {
    color: "#E57373",
    marginTop: 12,
    textAlign: "center",
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingOverlay: {
    position: "absolute",
    top: 55,
    right: 20,
  },
});
