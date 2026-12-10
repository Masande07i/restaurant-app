import { query } from "../config/database";

export const createOrderItemCustomizationsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS order_item_customizations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
      customization_name VARCHAR(100) NOT NULL,
      additional_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CHECK (additional_price >= 0)
    )
  `;

  await query(sql);
};
