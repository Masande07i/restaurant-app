import { randomUUID } from "crypto";
import { query, sql, transaction } from "../config/database";

// Create an order from the customer's cart
export const createOrder = async (
  userId: string,
  deliveryAddress: string
) => {
  const cart = await query(
    `SELECT id FROM carts WHERE user_id = $1`,
    [userId]
  );

  if (!cart[0]) {
    throw new Error("Your cart is empty");
  }

  const cartItems = await query(
    `SELECT
      ci.id,
      ci.food_id,
      ci.quantity,
      f.name,
      f.price
     FROM cart_items ci
     JOIN foods f ON ci.food_id = f.id
     WHERE ci.cart_id = $1
       AND f.is_available = TRUE`,
    [cart[0].id]
  );

  if (cartItems.length === 0) {
    throw new Error("Your cart is empty");
  }

  const orderId = randomUUID();
  const deliveryFee = 0;

  const orderItems = [];

  let subtotal = 0;

  for (const item of cartItems) {
    const customizations = await query(
      `SELECT
        fco.name,
        fco.additional_price
       FROM cart_item_customizations cic
       JOIN food_customization_options fco
         ON cic.customization_option_id = fco.id
       WHERE cic.cart_item_id = $1`,
      [item.id]
    );

    const foodPrice = Number(item.price);

    const customizationTotal = customizations.reduce(
      (sum: number, option: any) =>
        sum + Number(option.additional_price),
      0
    );

    const itemTotal =
      (foodPrice + customizationTotal) * Number(item.quantity);

    subtotal += itemTotal;

    orderItems.push({
      id: randomUUID(),
      foodId: item.food_id,
      foodName: item.name,
      unitPrice: foodPrice,
      quantity: Number(item.quantity),
      itemTotal,
      customizations,
    });
  }

  subtotal = Number(subtotal.toFixed(2));

  const total = Number((subtotal + deliveryFee).toFixed(2));

  const statements = [
    sql`
      INSERT INTO orders (
        id,
        user_id,
        delivery_address,
        subtotal,
        delivery_fee,
        total
      )
      VALUES (
        ${orderId},
        ${userId},
        ${deliveryAddress},
        ${subtotal},
        ${deliveryFee},
        ${total}
      )
    `,
  ];

  for (const item of orderItems) {
    statements.push(sql`
      INSERT INTO order_items (
        id,
        order_id,
        food_id,
        food_name,
        unit_price,
        quantity,
        item_total
      )
      VALUES (
        ${item.id},
        ${orderId},
        ${item.foodId},
        ${item.foodName},
        ${item.unitPrice},
        ${item.quantity},
        ${item.itemTotal}
      )
    `);

    for (const option of item.customizations) {
      statements.push(sql`
        INSERT INTO order_item_customizations (
          order_item_id,
          customization_name,
          additional_price
        )
        VALUES (
          ${item.id},
          ${option.name},
          ${Number(option.additional_price)}
        )
      `);
    }
  }

  statements.push(sql`
    DELETE FROM cart_items
    WHERE cart_id = ${cart[0].id}
  `);

  await transaction(statements);

  return {
    id: orderId,
    subtotal,
    deliveryFee,
    total,
    paymentStatus: "pending",
    orderStatus: "pending",
  };
};

// Get all orders belonging to a customer
export const getCustomerOrders = async (userId: string) => {
  const orders = await query(
    `SELECT *
     FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return orders;
};

// Get one order with its food items and customisations
export const getOrderById = async (
  userId: string,
  orderId: string
) => {
  const orders = await query(
    `SELECT *
     FROM orders
     WHERE id = $1 AND user_id = $2`,
    [orderId, userId]
  );

  if (!orders[0]) {
    return null;
  }

  const items = await query(
    `SELECT *
     FROM order_items
     WHERE order_id = $1`,
    [orderId]
  );

  for (const item of items) {
    const customizations = await query(
      `SELECT *
       FROM order_item_customizations
       WHERE order_item_id = $1`,
      [item.id]
    );

    item.customizations = customizations;
  }

  return {
    ...orders[0],
    items,
  };
};

// Get all orders for the admin dashboard
export const getAllOrders = async () => {
  const orders = await query(
    `SELECT
      o.*,
      u.first_name,
      u.surname,
      u.email,
      u.contact_number
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`
  );

  return orders;
};

// Update order status
export const updateOrderStatus = async (
  orderId: string,
  orderStatus: string
) => {
  const allowedStatuses = [
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];

  if (!allowedStatuses.includes(orderStatus)) {
    throw new Error("Invalid order status");
  }

  const result = await query(
    `UPDATE orders
     SET order_status = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [orderId, orderStatus]
  );

  return result[0] || null;
};
