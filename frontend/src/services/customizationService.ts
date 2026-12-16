import { api } from "./api";

export interface CustomizationOption {
  id: string;
  group_id: string;
  name: string;
  additional_price: number | string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomizationGroup {
  id: string;
  food_id: string;
  name: string;
  type: "side" | "drink" | "extra" | "ingredient";
  min_selections: number;
  max_selections: number;
  is_required: boolean;
  created_at: string;
  updated_at: string;
  options: CustomizationOption[];
}

export const getFoodCustomizations = async (
  foodId: string
): Promise<CustomizationGroup[]> => {
  return api(`/customizations/food/${foodId}`);
};
