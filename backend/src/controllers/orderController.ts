import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import * as orderService from "../services/orderService";

// Place an order
export const createOrder = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { deliveryAddress } = req.body;

    if (
      !deliveryAddress ||
      typeof deliveryAddress !== "string" ||
      !deliveryAddress.trim()
    ) {
      return res.status(400).json({
        message: "Delivery address is required",
      });
    }

    const order = await orderService.createOrder(
      userId as string,
      deliveryAddress.trim()
    );

    return res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error: any) {
    console.error(error);

    return res.status(400).json({
      message: error.message || "Failed to place order",
    });
  }
};

// Get customer's order history
export const getCustomerOrders = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;

    const orders = await orderService.getCustomerOrders(
      userId as string
    );

    return res.status(200).json({
      message: "Orders retrieved successfully",
      orders,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to retrieve orders",
    });
  }
};

// Get one order's details
export const getOrderById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const orderId = Array.isArray(req.params.orderId)
      ? req.params.orderId[0]
      : req.params.orderId;

    const order = await orderService.getOrderById(
      userId as string,
      orderId
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      message: "Order details retrieved successfully",
      order,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to retrieve order details",
    });
  }
};
