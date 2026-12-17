
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { fetchCart } from "../../store/features/cartSlice";
import {
  createOrder,
  initializePayment,
} from "../../services/checkoutService";

const ORANGE = "#D97745";

export default function CheckoutScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { token, user, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const { cart } = useAppSelector((state) => state.cart);

  const [isMounted, setIsMounted] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (user?.address) {
      setDeliveryAddress((current) => current || user.address);
    }
  }, [user?.address]);

  const formatPrice = (price: number | string) =>
    `R ${Number(price).toFixed(2)}`;

  const startPayment = async (
    currentOrderId: string,
    paymentWindow?: Window | null
  ) => {
    if (!token) return;

    const response = await initializePayment(currentOrderId, token);
    const authorizationUrl = response.payment.authorizationUrl;

    if (Platform.OS === "web") {
      if (paymentWindow) {
        paymentWindow.location.href = authorizationUrl;
      } else {
        throw new Error(
          "Paystack could not open. Please allow popups in your browser and try again."
        );
      }
    } else {
      await Linking.openURL(authorizationUrl);
    }
  };

  const handlePlaceOrder = async () => {
    if (!token) {
      router.push("/(auth)/login");
      return;
    }

    if (!deliveryAddress.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    if (!cart || cart.items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const paymentWindow =
      Platform.OS === "web" ? window.open("about:blank", "_blank") : null;

    if (Platform.OS === "web" && !paymentWindow) {
      setError("Please allow popups in your browser to continue to Paystack.");
      return;
    }

    setIsProcessing(true);
    setError("");
    setMessage("");

    try {
      let currentOrderId = orderId;

      if (!currentOrderId) {
        const response = await createOrder(
          deliveryAddress.trim(),
          token
        );

        currentOrderId = response.order.id;
        setOrderId(currentOrderId);

        await dispatch(fetchCart(token));
      }

      await startPayment(currentOrderId, paymentWindow);
    } catch (err) {
      paymentWindow?.close();

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start your payment."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isMounted) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Ionicons name="lock-closed-outline" size={55} color={ORANGE} />

        <Text style={styles.heading}>Login required</Text>

        <Text style={styles.muted}>
          Please log in before placing an order.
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

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={23} color="#F5F1E8" />
          <Text style={styles.backText}>Back to cart</Text>
        </Pressable>

        <Text style={styles.title}>Checkout</Text>

        <Text style={styles.subtitle}>
          Review your order and delivery details.
        </Text>

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Ionicons name="location-outline" size={22} color={ORANGE} />
            <Text style={styles.sectionTitle}>Delivery address</Text>
          </View>

          <TextInput
            style={styles.addressInput}
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            placeholder="Enter your delivery address"
            placeholderTextColor="#777"
            multiline
            editable={!orderId && !isProcessing}
          />

          <Text style={styles.hint}>
            You can update your delivery address before placing your order.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Ionicons name="receipt-outline" size={22} color={ORANGE} />
            <Text style={styles.sectionTitle}>Order summary</Text>
          </View>

          {cart?.items.map((item) => {
            const customizationsTotal = (item.customizations || []).reduce(
              (sum, option) =>
                sum + Number(option.additional_price || 0),
              0
            );

            const unitPrice = Number(item.price) + customizationsTotal;

            return (
              <View key={item.id} style={styles.summaryRow}>
                <View style={styles.summaryDetails}>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={styles.muted}>
                    Quantity: {item.quantity}
                  </Text>
                </View>

                <Text style={styles.price}>
                  {formatPrice(unitPrice * item.quantity)}
                </Text>
              </View>
            );
          })}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>

            <Text style={styles.totalPrice}>
              {formatPrice(cart?.total || 0)}
            </Text>
          </View>
        </View>

        <View style={styles.paymentInfo}>
          <Ionicons
            name="shield-checkmark-outline"
            size={23}
            color={ORANGE}
          />

          <View style={styles.paymentTextContainer}>
            <Text style={styles.paymentTitle}>Secure payment</Text>

            <Text style={styles.muted}>
              Payments are processed securely through Paystack.
              After payment, your transaction will be verified automatically.
            </Text>
          </View>
        </View>

        {message ? (
          <Text style={styles.successText}>{message}</Text>
        ) : null}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Pressable
          style={[
            styles.primaryButton,
            isProcessing && styles.disabledButton,
          ]}
          onPress={handlePlaceOrder}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#121212" />
          ) : (
            <>
              <Text style={styles.primaryButtonText}>
                {orderId ? "Continue to payment" : "Place order and pay"}
              </Text>

              <Ionicons
                name="arrow-forward"
                size={20}
                color="#121212"
              />
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 35,
  },
  center: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 25,
  },
  backText: {
    color: "#F5F1E8",
    fontSize: 15,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 28,
    fontWeight: "bold",
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    color: "#999",
    marginTop: 7,
    marginBottom: 25,
  },
  section: {
    backgroundColor: "#1E1E1E",
    padding: 17,
    borderRadius: 14,
    marginBottom: 18,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
  },
  addressInput: {
    backgroundColor: "#292929",
    color: "#F5F1E8",
    borderRadius: 10,
    padding: 14,
    minHeight: 85,
    textAlignVertical: "top",
    fontSize: 14,
  },
  hint: {
    color: "#999",
    fontSize: 12,
    marginTop: 9,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    gap: 12,
  },
  summaryDetails: {
    flex: 1,
  },
  foodName: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
  },
  muted: {
    color: "#999",
    fontSize: 12,
    marginTop: 5,
  },
  price: {
    color: "#F5F1E8",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#383838",
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: "#F5F1E8",
    fontSize: 16,
    fontWeight: "600",
  },
  totalPrice: {
    color: ORANGE,
    fontSize: 21,
    fontWeight: "bold",
  },
  paymentInfo: {
    flexDirection: "row",
    backgroundColor: "#1E1E1E",
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 20,
  },
  paymentTextContainer: {
    flex: 1,
  },
  paymentTitle: {
    color: "#F5F1E8",
    fontWeight: "bold",
    marginBottom: 5,
  },
  primaryButton: {
    backgroundColor: ORANGE,
    borderRadius: 12,
    padding: 17,
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: "#121212",
    fontWeight: "bold",
    fontSize: 15,
  },
  disabledButton: {
    opacity: 0.6,
  },
  successText: {
    color: "#81C784",
    marginBottom: 15,
    textAlign: "center",
  },
  errorText: {
    color: "#E57373",
    marginBottom: 15,
    textAlign: "center",
  },
});
