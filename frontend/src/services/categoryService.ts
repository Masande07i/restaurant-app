
import { api } from "./api";
import type {
  Category,
  CategoryResponse,
} from "../store/features/categorySlice";

export interface CategoryData {
  name: string;
  description: string;
  imageUrl: string;
}

export const getCategories = async (): Promise<Category[]> => {
  return api("/categories");
};

export const getAdminCategories = async (
  token: string
): Promise<Category[]> => {
  return api("/categories/admin/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createCategory = async (
  data: CategoryData,
  token: string
): Promise<CategoryResponse> => {
  return api("/categories", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateCategory = async (
  id: string,
  data: CategoryData,
  token: string
): Promise<CategoryResponse> => {
  return api(`/categories/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateCategoryStatus = async (
  id: string,
  isActive: boolean,
  token: string
): Promise<CategoryResponse> => {
  return api(`/categories/${id}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ isActive }),
  });
};

export const deleteCategory = async (
  id: string,
  token: string
): Promise<CategoryResponse> => {
  return api(`/categories/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

