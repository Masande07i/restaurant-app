import { Router } from "express";
import { authenticate, adminOnly } from "../middleware/authMiddleware";
import * as orderController from "../controllers/orderController";

const router = Router();

router.use(authenticate);

// Customer routes
router.post("/", orderController.createOrder);
router.get("/", orderController.getCustomerOrders);
router.get("/:orderId", orderController.getOrderById);

// Admin routes
router.get("/admin/all", adminOnly, orderController.getAllOrders);
router.patch("/admin/:orderId/status",adminOnly,orderController.updateOrderStatus);

export default router;
