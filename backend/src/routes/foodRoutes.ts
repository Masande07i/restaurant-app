import express from "express";
import * as foodController from "../controllers/foodController";
import { authenticate, adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

// Public routes
router.get("/", foodController.getFoods);
router.get("/search", foodController.searchFoods);
router.get("/category/:categoryId", foodController.getFoodsByCategory);
router.get("/:id", foodController.getFood);

// Admin routes
router.get("/admin/all", authenticate, adminOnly, foodController.getAllFoods);
router.post("/", authenticate, adminOnly, foodController.createFood);
router.put("/:id", authenticate, adminOnly, foodController.updateFood);
router.patch("/:id/availability", authenticate, adminOnly, foodController.changeFoodAvailability);
router.delete("/:id", authenticate, adminOnly, foodController.deleteFood);

export default router;


//plan 6

