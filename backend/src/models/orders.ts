import { query } from "../config/database";

export const createOrdersTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id),
      delivery_address TEXT NOT NULL,
      subtotal DECIMAL(10, 2) NOT NULL,
      delivery_fee DECIMAL(10, 2) DEFAULT 0,
      total DECIMAL(10, 2) NOT NULL,
      payment_reference VARCHAR(255),
      payment_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
          payment_status IN ('pending', 'paid', 'failed', 'refunded')
        ),
      order_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (
          order_status IN (
            'pending',
            'confirmed',
            'preparing',
            'ready',
            'out_for_delivery',
            'delivered',
            'cancelled'
          )
        ),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CHECK (subtotal >= 0),
      CHECK (delivery_fee >= 0),
      CHECK (total >= 0)
    )
  `;

  await query(sql);
};
