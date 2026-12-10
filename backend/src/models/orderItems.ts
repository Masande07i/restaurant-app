import { query } from "../config/database";

export const createOrderItemsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS order_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      food_id UUID REFERENCES foods(id) ON DELETE SET NULL,
      food_name VARCHAR(150) NOT NULL,
      unit_price DECIMAL(10, 2) NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      item_total DECIMAL(10, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CHECK (unit_price >= 0),
      CHECK (item_total >= 0)
    )
  `;

  await query(sql);
};
