export interface OrderItemCustomization {
  id: string;
  order_item_id: string;
  customization_name: string;
  additional_price: number | string;
  created_at: Date;
}
