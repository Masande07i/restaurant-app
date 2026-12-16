import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getFoods,
  getFoodById,
  Food,
} from "../../services/foodService";
import {
  getFoodCustomizations,
  CustomizationGroup,
} from "../../services/customizationService";

interface FoodState {
  foods: Food[];
  selectedFood: Food | null;
  customizations: CustomizationGroup[];
  isLoading: boolean;
  isDetailsLoading: boolean;
  isCustomizationsLoading: boolean;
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

export const fetchFoodCustomizations = createAsyncThunk(
  "foods/fetchFoodCustomizations",
  async (foodId: string, { rejectWithValue }) => {
    try {
      return await getFoodCustomizations(foodId);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to fetch food customizations"
      );
    }
  }
);

const initialState: FoodState = {
  foods: [],
  selectedFood: null,
  customizations: [],
  isLoading: false,
  isDetailsLoading: false,
  isCustomizationsLoading: false,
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
      })
      .addCase(fetchFoodCustomizations.pending, (state) => {
        state.isCustomizationsLoading = true;
        state.customizations = [];
      })
      .addCase(fetchFoodCustomizations.fulfilled, (state, action) => {
        state.isCustomizationsLoading = false;
        state.customizations = action.payload;
      })
      .addCase(fetchFoodCustomizations.rejected, (state, action) => {
        state.isCustomizationsLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearFoodError } = foodSlice.actions;
export default foodSlice.reducer;
