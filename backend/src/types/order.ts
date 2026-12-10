export interface Order {
  id: string;
  user_id: string;
  delivery_address: string;
  subtotal: number | string;
  delivery_fee: number | string;
  total: number | string;
  payment_reference: string | null;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  order_status:
    | "pending"
    | "confirmed"
    | "preparing"
    | "ready"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  created_at: Date;
  updated_at: Date;
}
