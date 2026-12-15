
import { api } from "./api";
import type { Category } from "../store/features/categorySlice";

export const getCategories = async (): Promise<Category[]> => {
  return api("/categories");
};
