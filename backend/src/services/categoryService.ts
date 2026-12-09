import { query } from "../config/database";

export const getAllCategories = async () => {
  const sql = `
    SELECT *
    FROM categories
    ORDER BY name ASC
  `;

  const result = await query(sql);
  return result;
};

export const getActiveCategories = async () => {
  const sql = `
    SELECT *
    FROM categories
    WHERE is_active = TRUE
    ORDER BY name ASC
  `;

  const result = await query(sql);
  return result;
};

export const getCategoryById = async (id: string) => {
  const sql = `
    SELECT *
    FROM categories
    WHERE id = $1
  `;

  const result = await query(sql, [id]);
  return result[0];
};

export const createCategory = async (
  name: string,
  description: string,
  imageUrl: string
) => {
  const sql = `
    INSERT INTO categories (name, description, image_url)
    VALUES ($1, $2, $3)
    RETURNING *
  `;

  const result = await query(sql, [
    name,
    description || null,
    imageUrl || null,
  ]);

  return result[0];
};

export const updateCategory = async (
  id: string,
  name: string,
  description: string,
  imageUrl: string
) => {
  const sql = `
    UPDATE categories
    SET
      name = $2,
      description = $3,
      image_url = $4,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING *
  `;

  const result = await query(sql, [
    id,
    name,
    description || null,
    imageUrl || null,
  ]);

  return result[0];
};

export const updateCategoryStatus = async (
  id: string,
  isActive: boolean
) => {
  const sql = `
    UPDATE categories
    SET
      is_active = $2,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING *
  `;

  const result = await query(sql, [id, isActive]);
  return result[0];
};

export const deleteCategory = async (id: string) => {
  const sql = `
    DELETE FROM categories
    WHERE id = $1
    RETURNING *
  `;

  const result = await query(sql, [id]);
  return result[0];
};
