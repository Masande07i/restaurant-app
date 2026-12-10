import { query } from "../config/database";

export const createCartItemCustomizationsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS cart_item_customizations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      cart_item_id UUID NOT NULL REFERENCES cart_items(id) ON DELETE CASCADE,
      customization_option_id UUID NOT NULL REFERENCES food_customization_options(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      UNIQUE (cart_item_id, customization_option_id)
    )
  `;

  await query(sql);
};
