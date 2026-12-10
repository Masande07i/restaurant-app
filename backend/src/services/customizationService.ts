import { query } from "../config/database";
import { CustomizationGroup } from "../types/customizationGroup";
import { CustomizationOption } from "../types/customizationOption";

// Get all customization groups for a food item
export const getFoodCustomizations = async (
  foodId: string
): Promise<CustomizationGroup[]> => {
  const result = await query(
    `SELECT * FROM food_customization_groups
     WHERE food_id = $1
     ORDER BY created_at ASC`,
    [foodId]
  );

  return result as CustomizationGroup[];
};

// Get options belonging to a customization group
export const getCustomizationOptions = async (
  groupId: string
): Promise<CustomizationOption[]> => {
  const result = await query(
    `SELECT * FROM food_customization_options
     WHERE group_id = $1 AND is_available = TRUE
     ORDER BY name ASC`,
    [groupId]
  );

  return result as CustomizationOption[];
};

// Create a customization group
export const createCustomizationGroup = async (
  foodId: string,
  name: string,
  type: string,
  minSelections: number,
  maxSelections: number,
  isRequired: boolean
): Promise<CustomizationGroup> => {
  const result = await query(
    `INSERT INTO food_customization_groups (
      food_id, name, type, min_selections, max_selections, is_required
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [foodId, name, type, minSelections, maxSelections, isRequired]
  );

  return result[0] as CustomizationGroup;
};

// Update a customization group
export const updateCustomizationGroup = async (
  id: string,
  name: string,
  type: string,
  minSelections: number,
  maxSelections: number,
  isRequired: boolean
): Promise<CustomizationGroup | null> => {
  const result = await query(
    `UPDATE food_customization_groups
     SET name = $2, type = $3, min_selections = $4,
         max_selections = $5, is_required = $6,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, name, type, minSelections, maxSelections, isRequired]
  );

  return (result[0] as CustomizationGroup) || null;
};

// Delete a customization group
export const deleteCustomizationGroup = async (
  id: string
): Promise<CustomizationGroup | null> => {
  const result = await query(
    `DELETE FROM food_customization_groups
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return (result[0] as CustomizationGroup) || null;
};

// Create an option inside a customization group
export const createCustomizationOption = async (
  groupId: string,
  name: string,
  additionalPrice: number
): Promise<CustomizationOption> => {
  const result = await query(
    `INSERT INTO food_customization_options (
      group_id, name, additional_price
    )
    VALUES ($1, $2, $3)
    RETURNING *`,
    [groupId, name, additionalPrice]
  );

  return result[0] as CustomizationOption;
};

// Update a customization option
export const updateCustomizationOption = async (
  id: string,
  name: string,
  additionalPrice: number
): Promise<CustomizationOption | null> => {
  const result = await query(
    `UPDATE food_customization_options
     SET name = $2, additional_price = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, name, additionalPrice]
  );

  return (result[0] as CustomizationOption) || null;
};

// Update option availability
export const updateCustomizationOptionAvailability = async (
  id: string,
  isAvailable: boolean
): Promise<CustomizationOption | null> => {
  const result = await query(
    `UPDATE food_customization_options
     SET is_available = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id, isAvailable]
  );

  return (result[0] as CustomizationOption) || null;
};

// Delete a customization option
export const deleteCustomizationOption = async (
  id: string
): Promise<CustomizationOption | null> => {
  const result = await query(
    `DELETE FROM food_customization_options
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return (result[0] as CustomizationOption) || null;
};
