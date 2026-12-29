
import { query } from "../config/database";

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

  const salesLast7Days = await query(
    `SELECT
      TO_CHAR(days.day, 'YYYY-MM-DD') AS date,
      COALESCE(SUM(o.total) FILTER (
        WHERE o.payment_status = 'paid'
      ), 0) AS revenue,
      COUNT(o.id) FILTER (
        WHERE o.payment_status = 'paid'
      ) AS paid_orders
     FROM generate_series(
       CURRENT_DATE - INTERVAL '6 days',
       CURRENT_DATE,
       INTERVAL '1 day'
     ) AS days(day)
     LEFT JOIN orders o
       ON DATE(o.created_at) = days.day
     GROUP BY days.day
     ORDER BY days.day`
  );

  const orderPerformance = await query(
    `SELECT
      order_status,
      COUNT(*) AS total
     FROM orders
     GROUP BY order_status
     ORDER BY order_status`
  );

  return {
    totalOrders: Number(orderStats[0].total_orders),
    pendingOrders: Number(orderStats[0].pending_orders),
    deliveredOrders: Number(orderStats[0].delivered_orders),
    totalRevenue: Number(orderStats[0].total_revenue),
    totalCustomers: Number(customerStats[0].total_customers),
    totalFoods: Number(foodStats[0].total_foods),
    popularFoods,
    salesLast7Days,
    orderPerformance,
  };
};
