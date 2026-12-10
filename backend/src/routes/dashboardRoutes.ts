import { Router } from "express";
import { authenticate, adminOnly } from "../middleware/authMiddleware";
import * as dashboardController from "../controllers/dashboardController";

const router = Router();

router.use(authenticate, adminOnly);

router.get("/", dashboardController.getDashboardStats);

export default router;