import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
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
  verifyPayment,
} from "../../services/checkoutService";

const ORANGE = "#D97745";

export default function CheckoutScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { token, user, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const { cart } = useAppSelector((state) => state.cart);

  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.address || ""
  );
  const [orderId, setOrderId] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [paymentComplete, setPaymentComplete] = useState(false);

  useEffect(() => {
    if (!deliveryAddress && user?.address) {
      setDeliveryAddress(user.address);
    }
  }, [user?.address, deliveryAddress]);

  const formatPrice = (price: number | string) =>
    `R ${Number(price).toFixed(2)}`;

  const startPayment = async (currentOrderId: string) => {
    if (!token) return;

    const response = await initializePayment(currentOrderId, token);

    setReference(response.payment.reference);
    setMessage("Your order is ready. Complete payment using Paystack.");

    await Linking.openURL(response.payment.authorizationUrl);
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

    setIsProcessing(true);
    setError("");
    setMessage("");

    try {
      const response = await createOrder(deliveryAddress.trim(), token);

      const newOrderId = response.order.id;

      setOrderId(newOrderId);

      dispatch(fetchCart(token));

      await startPayment(newOrderId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to place your order."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!orderId || !token) return;

    setIsProcessing(true);
    setError("");

    try {
      await startPayment(orderId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to initialise payment."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!reference || !token) return;

    setIsProcessing(true);
    setError("");

    try {
      const response = await verifyPayment(reference, token);

      if (response.paymentStatus === "paid") {
        setPaymentComplete(true);
        setMessage("Payment successful! Your order is confirmed.");
        dispatch(fetchCart(token));
      } else {
        setError("Payment has not been completed yet.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment verification failed."
      );
    } finally {
      setIsProcessing(false);
    }
  };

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

  if (paymentComplete) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="checkmark-circle"
          size={85}
          color="#66BB6A"
        />

        <Text style={styles.heading}>Payment successful!</Text>
        <Text style={styles.muted}>
          Your order has been confirmed.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.replace("/(customer)/(tabs)/orders")}
        >
          <Text style={styles.primaryButtonText}>View my orders</Text>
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
            editable={!orderId}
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
          <Ionicons name="shield-checkmark-outline" size={23} color={ORANGE} />
          <View style={styles.paymentTextContainer}>
            <Text style={styles.paymentTitle}>Secure payment</Text>
            <Text style={styles.muted}>
              Payments are processed securely through Paystack.
              You will complete payment on the Paystack checkout page.
            </Text>
          </View>
        </View>

        {message ? (
          <Text style={styles.successText}>{message}</Text>
        ) : null}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {!orderId ? (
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
                  Place order and pay
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#121212" />
              </>
            )}
          </Pressable>
        ) : (
          <>
            {!reference && (
              <Pressable
                style={[
                  styles.primaryButton,
                  isProcessing && styles.disabledButton,
                ]}
                onPress={handleRetryPayment}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#121212" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    Retry payment
                  </Text>
                )}
              </Pressable>
            )}

            {reference && (
              <Pressable
                style={[
                  styles.primaryButton,
                  isProcessing && styles.disabledButton,
                ]}
                onPress={handleVerifyPayment}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#121212" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    I've completed payment - Verify
                  </Text>
                )}
              </Pressable>
            )}
          </>
        )}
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
  heading: {
  fontSize: 24,
  fontWeight: "bold",
  color: "#F5F1E8",
  marginBottom: 8,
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
