import { query } from "../config/database";

export const createCustomizationOptionsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS food_customization_options (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      group_id UUID NOT NULL REFERENCES food_customization_groups(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL,
      additional_price DECIMAL(10, 2) DEFAULT 0,
      is_available BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      CHECK (additional_price >= 0)
    )
  `;

  await query(sql);
};
