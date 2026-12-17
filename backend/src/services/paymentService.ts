
import dotenv from "dotenv";
import { query } from "../config/database";

dotenv.config();

const PAYSTACK_URL = "https://api.paystack.co";

const getPaystackSecret = (): string => {
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    throw new Error(
      "PAYSTACK_SECRET_KEY is missing. Check your backend .env file."
    );
  }

  return secret;
};

const getPaystackCallbackUrl = (): string => {
  const callbackUrl = process.env.PAYSTACK_CALLBACK_URL;

  if (!callbackUrl) {
    throw new Error(
      "PAYSTACK_CALLBACK_URL is missing. Check your backend .env file."
    );
  }

  return callbackUrl;
};

// Initialise payment for an order
export const initializePayment = async (
  userId: string,
  orderId: string
) => {
  const orders = await query(
    `SELECT
      o.id,
      o.total,
      o.payment_status,
      o.order_status,
      u.email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     WHERE o.id = $1 AND o.user_id = $2`,
    [orderId, userId]
  );

  if (!orders[0]) {
    throw new Error("Order not found");
  }

  const order = orders[0];

  if (order.order_status !== "pending") {
    throw new Error("This order cannot be paid for");
  }

  if (order.payment_status === "paid") {
    throw new Error("This order has already been paid");
  }

  const amount = Math.round(Number(order.total) * 100);

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid order amount");
  }

  const response = await fetch(
    `${PAYSTACK_URL}/transaction/initialize`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getPaystackSecret()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: order.email,
        amount,
        currency: "ZAR",
        callback_url: getPaystackCallbackUrl(),
        metadata: {
          orderId: order.id,
          userId,
        },
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(
      result.message || "Failed to initialise payment"
    );
  }

  await query(
    `UPDATE orders
     SET payment_reference = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND user_id = $3`,
    [result.data.reference, orderId, userId]
  );

  return {
    authorizationUrl: result.data.authorization_url,
    accessCode: result.data.access_code,
    reference: result.data.reference,
  };
};

// Verify payment with Paystack
export const verifyPayment = async (
  userId: string,
  reference: string
) => {
  const response = await fetch(
    `${PAYSTACK_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getPaystackSecret()}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(
      result.message || "Failed to verify payment"
    );
  }

  const payment = result.data;

  const orders = await query(
    `SELECT id, total, payment_status
     FROM orders
     WHERE payment_reference = $1
       AND user_id = $2`,
    [reference, userId]
  );

  if (!orders[0]) {
    throw new Error("Order not found for this payment");
  }

  const order = orders[0];

  if (order.payment_status === "paid") {
    return {
      message: "Payment has already been verified",
      paymentStatus: "paid",
      orderId: order.id,
    };
  }

  const expectedAmount = Math.round(Number(order.total) * 100);

  if (
    payment.status !== "success" ||
    payment.currency !== "ZAR" ||
    Number(payment.amount) !== expectedAmount
  ) {
    if (payment.status === "failed") {
      await query(
        `UPDATE orders
         SET payment_status = 'failed',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [order.id]
      );
    }

    throw new Error("Payment could not be verified");
  }

  await query(
    `UPDATE orders
     SET payment_status = 'paid',
         order_status = 'confirmed',
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [order.id]
  );

  return {
    message: "Payment verified successfully",
    paymentStatus: "paid",
    orderId: order.id,
  };
};
