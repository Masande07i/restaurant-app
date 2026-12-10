import { Request, Response } from "express";
import * as restaurantService from "../services/restaurantService";

// Get restaurant details
export const getRestaurant = async (
  req: Request,
  res: Response
) => {
  try {
    const restaurant = await restaurantService.getRestaurant();

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant details not found",
      });
    }

    return res.status(200).json({
      message: "Restaurant details retrieved successfully",
      restaurant,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to retrieve restaurant details",
    });
  }
};

// Update restaurant details
export const updateRestaurant = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      description,
      address,
      contactNumber,
      openingHours,
      deliveryFee,
    } = req.body;

    if (
      !name ||
      !address ||
      !contactNumber ||
      !openingHours ||
      deliveryFee === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required restaurant details",
      });
    }

    if (
      typeof name !== "string" ||
      typeof address !== "string" ||
      typeof contactNumber !== "string" ||
      typeof openingHours !== "object" ||
      Array.isArray(openingHours) ||
      openingHours === null ||
      typeof deliveryFee !== "number" ||
      !Number.isFinite(deliveryFee) ||
      deliveryFee < 0
    ) {
      return res.status(400).json({
        message: "Invalid restaurant details",
      });
    }

    const restaurant = await restaurantService.updateRestaurant(
      name.trim(),
      typeof description === "string" ? description.trim() : "",
      address.trim(),
      contactNumber.trim(),
      openingHours,
      deliveryFee
    );

    return res.status(200).json({
      message: "Restaurant details updated successfully",
      restaurant,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to update restaurant details",
    });
  }
};