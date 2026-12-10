
import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import * as cartService from "../services/cartService";

// Get customer's cart
export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const cart = await cartService.getCart(userId as string);

    return res.status(200).json({
      message: "Cart retrieved successfully",
      cart,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to retrieve cart",
    });
  }
};

// Add food to cart
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { foodId, quantity, customizationOptionIds = [] } = req.body;

    if (!foodId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Food ID and a valid quantity are required",
      });
    }

    if (
      !Array.isArray(customizationOptionIds) ||
      !customizationOptionIds.every(
        (id: any) => typeof id === "string"
      )
    ) {
      return res.status(400).json({
        message: "Customization option IDs must be an array of strings",
      });
    }

    const cartItem = await cartService.addToCart(
      userId as string,
      foodId,
      quantity,
      customizationOptionIds
    );

    return res.status(201).json({
      message: "Food added to cart successfully",
      cartItem,
    });
  } catch (error: any) {
    console.error(error);
    return res.status(400).json({
      message: error.message || "Failed to add food to cart",
    });
  }
};

// Update cart item quantity
export const updateCartItemQuantity = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const itemId = Array.isArray(req.params.itemId)
      ? req.params.itemId[0]
      : req.params.itemId;
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "A valid quantity is required",
      });
    }

    const cartItem = await cartService.updateCartItemQuantity(
      userId as string,
      itemId,
      quantity
    );

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      message: "Cart item quantity updated successfully",
      cartItem,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to update cart item quantity",
    });
  }
};

// Update cart item customisations
export const updateCartItemCustomizations = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const itemId = Array.isArray(req.params.itemId)
      ? req.params.itemId[0]
      : req.params.itemId;
    const { customizationOptionIds } = req.body;

    if (
      !Array.isArray(customizationOptionIds) ||
      !customizationOptionIds.every(
        (id: any) => typeof id === "string"
      )
    ) {
      return res.status(400).json({
        message: "Customization option IDs must be an array of strings",
      });
    }

    const cartItem =
      await cartService.updateCartItemCustomizations(
        userId as string,
        itemId,
        customizationOptionIds
      );

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      message: "Cart item customisations updated successfully",
      cartItem,
    });
  } catch (error: any) {
    console.error(error);
    return res.status(400).json({
      message: error.message || "Failed to update cart item customisations",
    });
  }
};

// Remove one item from cart
export const removeCartItem = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const itemId = Array.isArray(req.params.itemId)
      ? req.params.itemId[0]
      : req.params.itemId;

    const cartItem = await cartService.removeCartItem(
      userId as string,
      itemId
    );

    if (!cartItem) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      message: "Cart item removed successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to remove cart item",
    });
  }
};

// Clear customer's cart
export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    await cartService.clearCart(userId as string);

    return res.status(200).json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to clear cart",
    });
  }
};
