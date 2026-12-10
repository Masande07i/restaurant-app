import express from "express";
import * as customizationController from "../controllers/customizationController";
import { authenticate, adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

// Public route
router.get("/food/:foodId", customizationController.getFoodCustomizations);

// Admin routes - Customization groups
router.post("/groups", authenticate, adminOnly, customizationController.createCustomizationGroup);
router.put("/groups/:id", authenticate, adminOnly, customizationController.updateCustomizationGroup);
router.delete("/groups/:id", authenticate, adminOnly, customizationController.deleteCustomizationGroup);

// Admin routes - Customization options
router.post("/options", authenticate, adminOnly, customizationController.createCustomizationOption);
router.put("/options/:id", authenticate, adminOnly, customizationController.updateCustomizationOption);
router.patch("/options/:id/availability", authenticate, adminOnly, customizationController.changeCustomizationOptionAvailability);
router.delete("/options/:id", authenticate, adminOnly, customizationController.deleteCustomizationOption);

export default router;
