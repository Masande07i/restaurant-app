
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getCategories,
  getAdminCategories,
} from "../../services/categoryService";

export interface Category {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface CategoryState {
  categories: Category[];
  adminCategories: Category[];
  isLoading: boolean;
  adminIsLoading: boolean;
  error: string | null;
  adminError: string | null;
}

export interface CategoryResponse {
  message: string;
  category: Category;
}

export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      return await getCategories();
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to fetch categories"
      );
    }
  }
);

export const fetchAdminCategories = createAsyncThunk(
  "categories/fetchAdminCategories",
  async (token: string, { rejectWithValue }) => {
    try {
      return await getAdminCategories(token);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to fetch admin categories"
      );
    }
  }
);

const initialState: CategoryState = {
  categories: [],
  adminCategories: [],
  isLoading: false,
  adminIsLoading: false,
  error: null,
  adminError: null,
};

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
      state.adminError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Customer categories
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Admin categories
      .addCase(fetchAdminCategories.pending, (state) => {
        state.adminIsLoading = true;
        state.adminError = null;
      })
      .addCase(fetchAdminCategories.fulfilled, (state, action) => {
        state.adminIsLoading = false;
        state.adminCategories = action.payload;
      })
      .addCase(fetchAdminCategories.rejected, (state, action) => {
        state.adminIsLoading = false;
        state.adminError = action.payload as string;
      });
  },
});

export const { clearCategoryError } = categorySlice.actions;

export default categorySlice.reducer;
