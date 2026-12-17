
import { api } from "./api";

export interface AddToCartData {
  foodId: string;
  quantity: number;
  customizationOptionIds: string[];
}

export interface CartCustomization {
  id: string;
  name: string;
  additional_price: number | string;
}

export interface CartItem {
  id: string;
  food_id: string;
  name: string;
  description: string;
  price: number | string;
  image_url: string | null;
  quantity: number;
  customizations: CartCustomization[];
}

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export interface CartResponse {
  message: string;
  cart: Cart;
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

export const getCart = async (token: string): Promise<CartResponse> => {
  return api("/cart", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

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

export const updateCartItemQuantity = async (
  itemId: string,
  quantity: number,
  token: string
) => {
  return api(`/cart/items/${itemId}/quantity`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ quantity }),
  });
};

export const updateCartItemCustomizations = async (
  itemId: string,
  customizationOptionIds: string[],
  token: string
) => {
  return api(`/cart/items/${itemId}/customizations`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ customizationOptionIds }),
  });
};

export const removeCartItem = async (
  itemId: string,
  token: string
) => {
  return api(`/cart/items/${itemId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const clearCart = async (token: string) => {
  return api("/cart", {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
