export interface CustomizationOption {
  id: string;
  group_id: string;
  name: string;
  additional_price: number | string;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}
