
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

export interface FoodData {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

export interface FoodResponse {
  message: string;
  food: Food;
}

export const getFoods = async (): Promise<Food[]> => {
  return api("/foods");
};

export const getFoodById = async (id: string): Promise<Food> => {
  return api(`/foods/${id}`);
};

// Admin food operations

export const getAdminFoods = async (
  token: string
): Promise<Food[]> => {
  return api("/foods/admin/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createAdminFood = async (
  data: FoodData,
  token: string
): Promise<FoodResponse> => {
  return api("/foods", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateAdminFood = async (
  id: string,
  data: FoodData,
  token: string
): Promise<FoodResponse> => {
  return api(`/foods/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateAdminFoodAvailability = async (
  id: string,
  isAvailable: boolean,
  token: string
): Promise<FoodResponse> => {
  return api(`/foods/${id}/availability`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ isAvailable }),
  });
};

export const deleteAdminFood = async (
  id: string,
  token: string
): Promise<FoodResponse> => {
  return api(`/foods/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
