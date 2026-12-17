
import { api } from "./api";

export interface Order {
  id: string;
  subtotal: number | string;
  delivery_fee: number | string;
  total: number | string;
  payment_status: string;
  order_status: string;
  delivery_address: string;
  created_at: string;
}

export interface OrdersResponse {
  message: string;
  orders: Order[];
}

export const getCustomerOrders = async (
  token: string
): Promise<OrdersResponse> => {
  return api("/orders", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
