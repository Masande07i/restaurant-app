import { Request, Response } from "express";
import * as foodService from "../services/foodService";

export const getFoods = async (
  req: Request,
  res: Response
) => {
  try {
    const foods = await foodService.getAvailableFoods();

    return res.status(200).json(foods);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching food menu"
    });
  }
};

export const getAllFoods = async (
  req: Request,
  res: Response
) => {
  try {
    const foods = await foodService.getAllFoods();

    return res.status(200).json(foods);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching foods"
    });
  }
};

export const getFood = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid food ID"
    });
  }

  try {
    const food = await foodService.getFoodById(id);

    if (!food) {
      return res.status(404).json({
        message: "Food item not found"
      });
    }

    return res.status(200).json(food);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching food item"
    });
  }
};

export const getFoodsByCategory = async (
  req: Request,
  res: Response
) => {
  const categoryId = req.params.categoryId;

  if (typeof categoryId !== "string" || !categoryId.trim()) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }

  try {
    const foods = await foodService.getFoodsByCategory(categoryId);

    return res.status(200).json(foods);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching foods by category"
    });
  }
};

export const searchFoods = async (
  req: Request,
  res: Response
) => {
  const searchTerm = req.query.search;

  if (typeof searchTerm !== "string" || !searchTerm.trim()) {
    return res.status(400).json({
      message: "Please provide a search term"
    });
  }

  try {
    const foods = await foodService.searchFoods(searchTerm.trim());

    return res.status(200).json(foods);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error searching foods"
    });
  }
};

export const createFood = async (
  req: Request,
  res: Response
) => {
  const {
    categoryId,
    name,
    description,
    price,
    imageUrl
  } = req.body;

  if (
    !categoryId ||
    !name ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    return res.status(400).json({
      message: "Category and food name are required"
    });
  }

  if (
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) <= 0
  ) {
    return res.status(400).json({
      message: "Please provide a valid food price"
    });
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Description must be a string"
    });
  }

  if (
    imageUrl !== undefined &&
    imageUrl !== null &&
    typeof imageUrl !== "string"
  ) {
    return res.status(400).json({
      message: "Image URL must be a string"
    });
  }

  try {
    const food = await foodService.createFood(
      categoryId,
      name.trim(),
      description ?? "",
      Number(price),
      imageUrl ?? ""
    );

    return res.status(201).json({
      message: "Food item created successfully",
      food
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error creating food item"
    });
  }
};

export const updateFood = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  const {
    categoryId,
    name,
    description,
    price,
    imageUrl
  } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid food ID"
    });
  }

  if (
    !categoryId ||
    !name ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    return res.status(400).json({
      message: "Category and food name are required"
    });
  }

  if (
    price === undefined ||
    !Number.isFinite(Number(price)) ||
    Number(price) <= 0
  ) {
    return res.status(400).json({
      message: "Please provide a valid food price"
    });
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Description must be a string"
    });
  }

  if (
    imageUrl !== undefined &&
    imageUrl !== null &&
    typeof imageUrl !== "string"
  ) {
    return res.status(400).json({
      message: "Image URL must be a string"
    });
  }

  try {
    const food = await foodService.updateFood(
      id,
      categoryId,
      name.trim(),
      description ?? "",
      Number(price),
      imageUrl ?? ""
    );

    if (!food) {
      return res.status(404).json({
        message: "Food item not found"
      });
    }

    return res.status(200).json({
      message: "Food item updated successfully",
      food
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating food item"
    });
  }
};

export const changeFoodAvailability = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;
  const { isAvailable } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid food ID"
    });
  }

  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({
      message: "A valid availability status is required"
    });
  }

  try {
    const food = await foodService.updateFoodAvailability(
      id,
      isAvailable
    );

    if (!food) {
      return res.status(404).json({
        message: "Food item not found"
      });
    }

    return res.status(200).json({
      message: "Food availability updated successfully",
      food
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating food availability"
    });
  }
};

export const deleteFood = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid food ID"
    });
  }

  try {
    const food = await foodService.deleteFood(id);

    if (!food) {
      return res.status(404).json({
        message: "Food item not found"
      });
    }

    return res.status(200).json({
      message: "Food item deleted successfully",
      food
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error deleting food item"
    });
  }
};
