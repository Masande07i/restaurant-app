export interface OrderItem {
  id: string;
  order_id: string;
  food_id: string | null;
  food_name: string;
  unit_price: number | string;
  quantity: number;
  item_total: number | string;
  created_at: Date;
}
