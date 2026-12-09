import express from "express";
import * as categoryController from "../controllers/categoryController";
import { authenticate, adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

// Public routes
router.get("/", categoryController.getActiveCustomerCategories);
router.get("/:id", categoryController.getCategory);

// Admin routes
router.get("/admin/all", authenticate, adminOnly, categoryController.getCategories);
router.post("/", authenticate, adminOnly, categoryController.createCategory);
router.put("/:id", authenticate, adminOnly, categoryController.updateCategory);
router.patch("/:id/status", authenticate, adminOnly, categoryController.changeCategoryStatus);
router.delete("/:id", authenticate, adminOnly, categoryController.deleteCategory);

export default router;
