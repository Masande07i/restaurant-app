import { query } from "../config/database";

export const createCustomizationGroupsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS food_customization_groups (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      food_id UUID NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL,
      type VARCHAR(20) NOT NULL CHECK (
        type IN ('side', 'drink', 'extra', 'ingredient')
      ),
      min_selections INTEGER DEFAULT 0,
      max_selections INTEGER DEFAULT 1,
      is_required BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      CHECK (min_selections >= 0),
      CHECK (max_selections >= min_selections)
    )
  `;

  await query(sql);
};
