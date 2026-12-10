import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import * as orderController from "../controllers/orderController";

const router = Router();

router.use(authenticate);
router.post("/", orderController.createOrder);
router.get("/", orderController.getCustomerOrders);
router.get("/:orderId", orderController.getOrderById);

export default router;
