import { api } from "./api";

export interface Food {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: string;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  category_name: string;
}

export const getFoods = async (): Promise<Food[]> => {
  return api("/foods");
};

export const getFoodById = async (id: string): Promise<Food> => {
  return api(`/foods/${id}`);
};
