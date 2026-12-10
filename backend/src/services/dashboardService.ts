import { query } from "../config/database";

// Get dashboard statistics
export const getDashboardStats = async () => {
  const orderStats = await query(
    `SELECT
      COUNT(*) AS total_orders,
      COUNT(*) FILTER (
        WHERE order_status = 'pending'
      ) AS pending_orders,
      COUNT(*) FILTER (
        WHERE order_status = 'delivered'
      ) AS delivered_orders,
      COALESCE(
        SUM(total) FILTER (WHERE payment_status = 'paid'),
        0
      ) AS total_revenue
     FROM orders`
  );

  const customerStats = await query(
    `SELECT COUNT(*) AS total_customers
     FROM users
     WHERE role = 'customer'`
  );

  const foodStats = await query(
    `SELECT COUNT(*) AS total_foods
     FROM foods`
  );

  const popularFoods = await query(
    `SELECT
      oi.food_name,
      SUM(oi.quantity) AS total_quantity
     FROM order_items oi
     JOIN orders o ON oi.order_id = o.id
     WHERE o.payment_status = 'paid'
     GROUP BY oi.food_name
     ORDER BY total_quantity DESC
     LIMIT 5`
  );

  return {
    totalOrders: Number(orderStats[0].total_orders),
    pendingOrders: Number(orderStats[0].pending_orders),
    deliveredOrders: Number(orderStats[0].delivered_orders),
    totalRevenue: Number(orderStats[0].total_revenue),
    totalCustomers: Number(customerStats[0].total_customers),
    totalFoods: Number(foodStats[0].total_foods),
    popularFoods,
  };
};