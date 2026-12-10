import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { testDbConnection } from "./config/database";
import { createUsersTable } from "./models/userModels";
import { createCategoriesTable } from "./models/categories";
import { createFoodsTable } from "./models/foods";
import { createCustomizationGroupsTable } from "./models/customizationGroups";
import { createCustomizationOptionsTable } from "./models/customizationOptions";
import { createCartsTable } from "./models/carts";
import { createCartItemsTable } from "./models/cartItems";
import { createCartItemCustomizationsTable } from "./models/cartItemCustomizations";
import { createOrdersTable } from "./models/orders";
import { createOrderItemsTable } from "./models/orderItems";
import { createOrderItemCustomizationsTable } from "./models/orderItemCustomizations";
import { createRestaurantTable } from "./models/restaurant";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import foodRoutes from "./routes/foodRoutes";
import customizationRoutes from "./routes/customizationRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import restaurantRoutes from "./routes/restaurantRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/customizations", customizationRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/restaurant", restaurantRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.send("Restaurant App API is running");
});

const startServer = async () => {
  try {
    await testDbConnection();
    await createUsersTable();
    await createCategoriesTable();
    await createFoodsTable();
    await createCustomizationGroupsTable();
    await createCustomizationOptionsTable();
    await createCartsTable();
    await createCartItemsTable();
    await createCartItemCustomizationsTable();
    await createOrdersTable();
    await createOrderItemsTable();
    await createOrderItemCustomizationsTable();
    await createRestaurantTable();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
