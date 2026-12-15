import { api } from "./api";

export interface Food {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export const getFoods = async (): Promise<Food[]> => {
  return api("/foods");
};
