import { api } from "./api";
import type { Category } from "../store/features/categorySlice";

interface CategoryResponse {
  message: string;
  categories: Category[];
}

export const getCategories = async (): Promise<CategoryResponse> => {
  return api("/categories");
};