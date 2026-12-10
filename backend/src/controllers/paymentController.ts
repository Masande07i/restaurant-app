import { Request, Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import * as paymentService from "../services/paymentService";

// Initialise payment
export const initializePayment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        message: "Order ID is required",
      });
    }

    const payment = await paymentService.initializePayment(
      userId as string,
      orderId
    );

    return res.status(200).json({
      message: "Payment initialised successfully",
      payment,
    });
  } catch (error: any) {
    console.error(error);

    return res.status(400).json({
      message: error.message || "Failed to initialise payment",
    });
  }
};

// Verify payment
export const verifyPayment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const reference = Array.isArray(req.params.reference)
      ? req.params.reference[0]
      : req.params.reference;

    const payment = await paymentService.verifyPayment(
      userId as string,
      reference
    );

    return res.status(200).json({
      ...payment,
    });
  } catch (error: any) {
    console.error(error);

    return res.status(400).json({
      message: error.message || "Failed to verify payment",
    });
  }
};
