
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getFoods,
  getFoodById,
  Food,
} from "../../services/foodService";

interface FoodState {
  foods: Food[];
  selectedFood: Food | null;
  isLoading: boolean;
  isDetailsLoading: boolean;
  error: string | null;
}

export const fetchFoods = createAsyncThunk(
  "foods/fetchFoods",
  async (_, { rejectWithValue }) => {
    try {
      return await getFoods();
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch foods"
      );
    }
  }
);

export const fetchFoodById = createAsyncThunk(
  "foods/fetchFoodById",
  async (id: string, { rejectWithValue }) => {
    try {
      return await getFoodById(id);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch food details"
      );
    }
  }
);

const initialState: FoodState = {
  foods: [],
  selectedFood: null,
  isLoading: false,
  isDetailsLoading: false,
  error: null,
};

const foodSlice = createSlice({
  name: "foods",
  initialState,
  reducers: {
    clearFoodError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFoods.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFoods.fulfilled, (state, action) => {
        state.isLoading = false;
        state.foods = action.payload;
      })
      .addCase(fetchFoods.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchFoodById.pending, (state) => {
        state.isDetailsLoading = true;
        state.selectedFood = null;
        state.error = null;
      })
      .addCase(fetchFoodById.fulfilled, (state, action) => {
        state.isDetailsLoading = false;
        state.selectedFood = action.payload;
      })
      .addCase(fetchFoodById.rejected, (state, action) => {
        state.isDetailsLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearFoodError } = foodSlice.actions;

export default foodSlice.reducer;
