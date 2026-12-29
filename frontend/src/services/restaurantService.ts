
import { api } from "./api";

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  contact_number: string;
  opening_hours: Record<string, string>;
  delivery_fee: number | string;
  updated_at: string;
}

export interface RestaurantData {
  name: string;
  description: string;
  address: string;
  contactNumber: string;
  openingHours: Record<string, string>;
  deliveryFee: number;
}

export const getRestaurant = async (): Promise<{
  message: string;
  restaurant: Restaurant;
}> => {
  return api("/restaurant");
};

export const updateRestaurant = async (
  data: RestaurantData,
  token: string
): Promise<{
  message: string;
  restaurant: Restaurant;
}> => {
  return api("/restaurant", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};
