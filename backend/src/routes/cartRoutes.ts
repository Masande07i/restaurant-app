
import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import * as cartController from "../controllers/cartController";

const router = Router();

// All cart routes require customer authentication
router.use(authenticate);
router.get("/", cartController.getCart);
router.post("/items", cartController.addToCart);
router.patch("/items/:itemId/quantity", cartController.updateCartItemQuantity);
router.put("/items/:itemId/customizations", cartController.updateCartItemCustomizations);
router.delete("/items/:itemId", cartController.removeCartItem);
router.delete("/", cartController.clearCart);

export default router;
