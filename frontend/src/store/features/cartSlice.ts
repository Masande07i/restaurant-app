import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  addToCart,
  AddToCartData,
  AddToCartResponse,
} from "../../services/cartService";

interface CartState {
  isAdding: boolean;
  error: string | null;
  successMessage: string | null;
}

export const addCartItem = createAsyncThunk(
  "cart/addCartItem",
  async (
    { data, token }: { data: AddToCartData; token: string },
    { rejectWithValue }
  ) => {
    try {
      return await addToCart(data, token);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to add item to cart"
      );
    }
  }
);

const initialState: CartState = {
  isAdding: false,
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
      .addCase(addCartItem.pending, (state) => {
        state.isAdding = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        state.isAdding = false;
        state.successMessage = action.payload.message;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.isAdding = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCartMessages } = cartSlice.actions;

export default cartSlice.reducer;
