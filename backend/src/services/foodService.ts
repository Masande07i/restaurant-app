
import { query } from "../config/database";
import { Food } from "../types/food";

export const getAllFoods = async (): Promise<Food[]> => {
  const result = await query(
    `SELECT f.*, c.name AS category_name
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     ORDER BY f.created_at DESC`
  );

  return result as Food[];
};

export const getAvailableFoods = async (): Promise<Food[]> => {
  const result = await query(
    `SELECT f.*, c.name AS category_name
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     WHERE f.is_available = TRUE
       AND c.is_active = TRUE
     ORDER BY f.created_at DESC`
  );

  return result as Food[];
};

export const getFoodById = async (
  id: string
): Promise<Food | null> => {
  const result = await query(
    `SELECT f.*, c.name AS category_name
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     WHERE f.id = $1`,
    [id]
  );

  return (result[0] as Food) || null;
};

export const getFoodsByCategory = async (
  categoryId: string
): Promise<Food[]> => {
  const result = await query(
    `SELECT f.*, c.name AS category_name
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     WHERE f.category_id = $1
       AND f.is_available = TRUE
       AND c.is_active = TRUE
     ORDER BY f.name ASC`,
    [categoryId]
  );

  return result as Food[];
};

export const searchFoods = async (
  searchTerm: string
): Promise<Food[]> => {
  const result = await query(
    `SELECT f.*, c.name AS category_name
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     WHERE f.is_available = TRUE
       AND c.is_active = TRUE
       AND f.name ILIKE $1
     ORDER BY f.name ASC`,
    [`%${searchTerm}%`]
  );

  return result as Food[];
};

export const createFood = async (
  categoryId: string,
  name: string,
  description: string,
  price: number,
  imageUrl: string
): Promise<Food> => {
  const result = await query(
    `INSERT INTO foods (
      category_id,
      name,
      description,
      price,
      image_url
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [categoryId, name, description, price, imageUrl]
  );

  return result[0] as Food;
};

export const updateFood = async (
  id: string,
  categoryId: string,
  name: string,
  description: string,
  price: number,
  imageUrl: string
): Promise<Food | null> => {
  const result = await query(
    `UPDATE foods
     SET category_id = $2,
         name = $3,
         description = $4,
         price = $5,
         image_url = $6,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, categoryId, name, description, price, imageUrl]
  );

  return (result[0] as Food) || null;
};

export const updateFoodAvailability = async (
  id: string,
  isAvailable: boolean
): Promise<Food | null> => {
  const result = await query(
    `UPDATE foods
     SET is_available = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, isAvailable]
  );

  return (result[0] as Food) || null;
};

export const deleteFood = async (
  id: string
): Promise<Food | null> => {
  const result = await query(
    `DELETE FROM foods
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return (result[0] as Food) || null;
};
