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
  first_name?: string;
  surname?: string;
  email?: string;
  contact_number?: string;
}

export interface OrdersResponse {
  message: string;
  orders: Order[];
}

export interface OrderResponse {
  message: string;
  order: Order;
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

// Get customer's orders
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

// Get all orders for admin
export const getAdminOrders = async (
  token: string
): Promise<OrdersResponse> => {
  return api("/orders/admin/all", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Update order status
export const updateAdminOrderStatus = async (
  orderId: string,
  orderStatus: OrderStatus,
  token: string
): Promise<OrderResponse> => {
  return api(`/orders/admin/${orderId}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ orderStatus }),
  });
};