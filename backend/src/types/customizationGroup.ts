export interface CustomizationGroup {
  id: string;
  food_id: string;
  name: string;
  type: "side" | "drink" | "extra" | "ingredient";
  min_selections: number;
  max_selections: number;
  is_required: boolean;
  created_at: Date;
  updated_at: Date;
}
