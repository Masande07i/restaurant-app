import { api } from "./api";

export interface AddToCartData {
  foodId: string;
  quantity: number;
  customizationOptionIds: string[];
}

export interface CartItemResponse {
  id: string;
  cart_id: string;
  food_id: string;
  quantity: number;
}

export interface AddToCartResponse {
  message: string;
  cartItem: CartItemResponse;
}

export const addToCart = async (
  data: AddToCartData,
  token: string
): Promise<AddToCartResponse> => {
  return api("/cart/items", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};
