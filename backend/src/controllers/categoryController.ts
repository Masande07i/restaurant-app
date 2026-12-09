import { Request, Response } from "express";
import * as categoryService from "../services/categoryService";

export const getCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await categoryService.getAllCategories();

    return res.status(200).json(categories);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching categories"
    });
  }
};

export const getActiveCustomerCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await categoryService.getActiveCategories();

    return res.status(200).json(categories);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching categories"
    });
  }
};

export const getCategory = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }

  try {
    const category = await categoryService.getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json(category);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching category"
    });
  }
};

export const createCategory = async (
  req: Request,
  res: Response
) => {
  const { name, description, imageUrl } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Category name is required"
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
    const category = await categoryService.createCategory(
      name.trim(),
      description ?? "",
      imageUrl ?? ""
    );

    return res.status(201).json({
      message: "Category created successfully",
      category
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error creating category"
    });
  }
};

export const updateCategory = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;
  const { name, description, imageUrl } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Category name is required"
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
    const category = await categoryService.updateCategory(
      id,
      name.trim(),
      description ?? "",
      imageUrl ?? ""
    );

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json({
      message: "Category updated successfully",
      category
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating category"
    });
  }
};

export const changeCategoryStatus = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;
  const { isActive } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      message: "A valid category status is required"
    });
  }

  try {
    const category = await categoryService.updateCategoryStatus(
      id,
      isActive
    );

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json({
      message: "Category status updated successfully",
      category
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating category status"
    });
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }

  try {
    const category = await categoryService.deleteCategory(id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json({
      message: "Category deleted successfully",
      category
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error deleting category. Food items may be linked to this category."
    });
  }
};
