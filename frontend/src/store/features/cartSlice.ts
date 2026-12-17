
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  addToCart,
  AddToCartData,
  Cart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../../services/cartService";

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  isAdding: boolean;
  isUpdating: boolean;
  error: string | null;
  successMessage: string | null;
}

const getErrorMessage = (error: unknown, fallback: string) => {
  return error instanceof Error ? error.message : fallback;
};

export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (token: string, { rejectWithValue }) => {
    try {
      const response = await getCart(token);
      return response.cart;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load cart")
      );
    }
  }
);

export const addCartItem = createAsyncThunk(
  "cart/addCartItem",
  async (
    { data, token }: { data: AddToCartData; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await addToCart(data, token);
      const cartResponse = await getCart(token);

      return {
        message: response.message,
        cart: cartResponse.cart,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to add item to cart")
      );
    }
  }
);

export const changeCartItemQuantity = createAsyncThunk(
  "cart/changeCartItemQuantity",
  async (
    {
      itemId,
      quantity,
      token,
    }: {
      itemId: string;
      quantity: number;
      token: string;
    },
    { rejectWithValue }
  ) => {
    try {
      await updateCartItemQuantity(itemId, quantity, token);
      const response = await getCart(token);
      return response.cart;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update quantity")
      );
    }
  }
);

export const deleteCartItem = createAsyncThunk(
  "cart/deleteCartItem",
  async (
    { itemId, token }: { itemId: string; token: string },
    { rejectWithValue }
  ) => {
    try {
      await removeCartItem(itemId, token);
      const response = await getCart(token);
      return response.cart;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to remove item")
      );
    }
  }
);

export const emptyCart = createAsyncThunk(
  "cart/emptyCart",
  async (token: string, { rejectWithValue }) => {
    try {
      await clearCart(token);
      const response = await getCart(token);
      return response.cart;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to clear cart")
      );
    }
  }
);

const initialState: CartState = {
  cart: null,
  isLoading: false,
  isAdding: false,
  isUpdating: false,
  error: null,
  successMessage: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Add item
      .addCase(addCartItem.pending, (state) => {
        state.isAdding = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        state.isAdding = false;
        state.cart = action.payload.cart;
        state.successMessage = action.payload.message;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.isAdding = false;
        state.error = action.payload as string;
      })

      // Update quantity
      .addCase(changeCartItemQuantity.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(changeCartItemQuantity.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
      })
      .addCase(changeCartItemQuantity.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })

      // Remove item
      .addCase(deleteCartItem.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(deleteCartItem.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
      })
      .addCase(deleteCartItem.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })

      // Clear cart
      .addCase(emptyCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(emptyCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.cart = action.payload;
        state.successMessage = "Cart cleared successfully";
      })
      .addCase(emptyCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCartMessages } = cartSlice.actions;

export default cartSlice.reducer;
