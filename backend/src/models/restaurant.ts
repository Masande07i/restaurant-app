import { query } from "../config/database";

export const createRestaurantTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS restaurant (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(150) NOT NULL,
      description TEXT,
      address TEXT NOT NULL,
      contact_number VARCHAR(20) NOT NULL,
      opening_hours JSONB,
      delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CHECK (delivery_fee >= 0)
    )
  `;

  await query(sql);
};