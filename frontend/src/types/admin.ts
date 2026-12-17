
export interface PopularFood {
  food_name: string;
  total_quantity: number | string;
}

export interface AdminDashboardStats {
  totalOrders: number | string;
  pendingOrders: number | string;
  deliveredOrders: number | string;
  totalRevenue: number | string;
  totalCustomers: number | string;
  totalFoods: number | string;
  popularFoods: PopularFood[];
}

export interface AdminDashboardResponse {
  message: string;
  stats: AdminDashboardStats;
}
