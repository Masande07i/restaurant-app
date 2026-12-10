export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  contact_number: string;
  opening_hours: Record<string, string> | null;
  delivery_fee: number | string;
  updated_at: Date;
}