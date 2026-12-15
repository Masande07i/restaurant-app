import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getFoods, Food } from "../../services/foodService";

interface FoodState {
  foods: Food[];
  isLoading: boolean;
  error: string | null;
}

export const fetchFoods = createAsyncThunk(
  "foods/fetchFoods",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getFoods();
      return response;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to fetch foods"
      );
    }
  }
);

const initialState: FoodState = {
  foods: [],
  isLoading: false,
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
      });
  },
});

export const { clearFoodError } = foodSlice.actions;

export default foodSlice.reducer;
