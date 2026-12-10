import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import * as paymentController from "../controllers/paymentController";

const router = Router();

router.use(authenticate);

router.post("/initialize", paymentController.initializePayment);
router.get("/verify/:reference", paymentController.verifyPayment);

export default router;
