
import { query } from "../config/database";
import { Category } from "../types/category";

export const getAllCategories = async (): Promise<Category[]> => {
  const result = await query(
    `SELECT * FROM categories ORDER BY name ASC`
  );

  return result as Category[];
};

export const getActiveCategories = async (): Promise<Category[]> => {
  const result = await query(
    `SELECT * FROM categories
     WHERE is_active = TRUE
     ORDER BY name ASC`
  );

  return result as Category[];
};

export const getCategoryById = async (
  id: string
): Promise<Category | null> => {
  const result = await query(
    `SELECT * FROM categories WHERE id = $1`,
    [id]
  );

  return (result[0] as Category) || null;
};

export const createCategory = async (
  name: string,
  description: string,
  imageUrl: string
): Promise<Category> => {
  const result = await query(
    `INSERT INTO categories (
      name,
      description,
      image_url,
      is_active
    )
    VALUES ($1, $2, $3, TRUE)
    RETURNING *`,
    [name, description || null, imageUrl || null]
  );

  return result[0] as Category;
};

export const updateCategory = async (
  id: string,
  name: string,
  description: string,
  imageUrl: string
): Promise<Category | null> => {
  const result = await query(
    `UPDATE categories
     SET name = $2,
         description = $3,
         image_url = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, name, description || null, imageUrl || null]
  );

  return (result[0] as Category) || null;
};

export const updateCategoryStatus = async (
  id: string,
  isActive: boolean
): Promise<Category | null> => {
  const result = await query(
    `UPDATE categories
     SET is_active = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, isActive]
  );

  return (result[0] as Category) || null;
};

export const deleteCategory = async (
  id: string
): Promise<Category | null> => {
  const result = await query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return (result[0] as Category) || null;
};
