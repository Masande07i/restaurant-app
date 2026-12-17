
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { fetchCart } from "../../store/features/cartSlice";
import { verifyPayment } from "../../services/checkoutService";

const ORANGE = "#D97745";

export default function PaymentReturnScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { reference } = useLocalSearchParams<{ reference?: string }>();

  const { token } = useAppSelector((state) => state.auth);

  const hasVerified = useRef(false);

  useEffect(() => {
    if (!reference || !token || hasVerified.current) {
      return;
    }

    hasVerified.current = true;

    const verify = async () => {
      try {
        const response = await verifyPayment(reference, token);

        if (String(response.paymentStatus).toLowerCase() === "paid") {
          await dispatch(fetchCart(token));

          if (Platform.OS === "web") {
            window.alert("Payment successful! Your order has been confirmed.");

            router.replace("/(customer)/(tabs)/orders");
          } else {
            Alert.alert(
              "Payment successful!",
              "Your order has been confirmed.",
              [
                {
                  text: "View orders",
                  onPress: () =>
                    router.replace("/(customer)/(tabs)/orders"),
                },
              ],
              { cancelable: false }
            );
          }
        } else {
          throw new Error("Your payment has not been confirmed.");
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Payment verification failed.";

        if (Platform.OS === "web") {
          window.alert(errorMessage);
          router.replace("/(customer)/(tabs)/orders");
        } else {
          Alert.alert(
            "Payment verification failed",
            errorMessage,
            [
              {
                text: "View orders",
                onPress: () =>
                  router.replace("/(customer)/(tabs)/orders"),
              },
            ],
            { cancelable: false }
          );
        }
      }
    };

    verify();
  }, [reference, token, dispatch, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={ORANGE} />

      <Text style={styles.title}>Verifying your payment</Text>

      <Text style={styles.description}>
        Please wait while we confirm your payment with Paystack.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 21,
    fontWeight: "bold",
    marginTop: 22,
  },
  description: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 21,
  },
});
