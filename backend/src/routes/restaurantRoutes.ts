import { Router } from "express";
import { authenticate, adminOnly } from "../middleware/authMiddleware";
import * as restaurantController from "../controllers/restaurantController";

const router = Router();

// Public route
router.get("/", restaurantController.getRestaurant);

// Admin route
router.put("/",authenticate,adminOnly,restaurantController.updateRestaurant);

export default router;