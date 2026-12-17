
import { api } from "./api";

export interface CreateOrderResponse {
  message: string;
  order: {
    id: string;
    total: number | string;
    [key: string]: any;
  };
}

export interface InitializePaymentResponse {
  message: string;
  payment: {
    authorizationUrl: string;
    accessCode: string;
    reference: string;
  };
}

export interface VerifyPaymentResponse {
  message: string;
  paymentStatus: string;
  orderId: string;
}

export const createOrder = async (
  deliveryAddress: string,
  token: string
): Promise<CreateOrderResponse> => {
  return api("/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ deliveryAddress }),
  });
};

export const initializePayment = async (
  orderId: string,
  token: string
): Promise<InitializePaymentResponse> => {
  return api("/payments/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ orderId }),
  });
};

export const verifyPayment = async (
  reference: string,
  token: string
): Promise<VerifyPaymentResponse> => {
  return api(`/payments/verify/${encodeURIComponent(reference)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
