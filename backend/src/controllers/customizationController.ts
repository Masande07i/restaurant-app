import { Request, Response } from "express";
import * as customizationService from "../services/customizationService";

const validTypes = ["side", "drink", "extra", "ingredient"];

export const getFoodCustomizations = async (
  req: Request,
  res: Response
) => {
  const foodId = req.params.foodId;

  if (typeof foodId !== "string" || !foodId.trim()) {
    return res.status(400).json({
      message: "Invalid food ID"
    });
  }

  try {
    const groups = await customizationService.getFoodCustomizations(foodId);

    const customizations = await Promise.all(
      groups.map(async (group) => ({
        ...group,
        options: await customizationService.getCustomizationOptions(group.id)
      }))
    );

    return res.status(200).json(customizations);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error fetching food customizations"
    });
  }
};

export const createCustomizationGroup = async (
  req: Request,
  res: Response
) => {
  const {
    foodId,
    name,
    type,
    minSelections,
    maxSelections,
    isRequired
  } = req.body;

  if (
    !foodId ||
    !name ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    return res.status(400).json({
      message: "Food ID and group name are required"
    });
  }

  if (!validTypes.includes(type)) {
    return res.status(400).json({
      message: "Invalid customization type"
    });
  }

  if (
    !Number.isInteger(minSelections) ||
    !Number.isInteger(maxSelections) ||
    minSelections < 0 ||
    maxSelections < minSelections
  ) {
    return res.status(400).json({
      message: "Invalid customization selection limits"
    });
  }

  if (typeof isRequired !== "boolean") {
    return res.status(400).json({
      message: "A valid required status is needed"
    });
  }

  try {
    const group = await customizationService.createCustomizationGroup(
      foodId,
      name.trim(),
      type,
      minSelections,
      maxSelections,
      isRequired
    );

    return res.status(201).json({
      message: "Customization group created successfully",
      group
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error creating customization group"
    });
  }
};

export const updateCustomizationGroup = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  const {
    name,
    type,
    minSelections,
    maxSelections,
    isRequired
  } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid customization group ID"
    });
  }

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Group name is required"
    });
  }

  if (!validTypes.includes(type)) {
    return res.status(400).json({
      message: "Invalid customization type"
    });
  }

  if (
    !Number.isInteger(minSelections) ||
    !Number.isInteger(maxSelections) ||
    minSelections < 0 ||
    maxSelections < minSelections
  ) {
    return res.status(400).json({
      message: "Invalid customization selection limits"
    });
  }

  if (typeof isRequired !== "boolean") {
    return res.status(400).json({
      message: "A valid required status is needed"
    });
  }

  try {
    const group = await customizationService.updateCustomizationGroup(
      id,
      name.trim(),
      type,
      minSelections,
      maxSelections,
      isRequired
    );

    if (!group) {
      return res.status(404).json({
        message: "Customization group not found"
      });
    }

    return res.status(200).json({
      message: "Customization group updated successfully",
      group
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating customization group"
    });
  }
};

export const deleteCustomizationGroup = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid customization group ID"
    });
  }

  try {
    const group = await customizationService.deleteCustomizationGroup(id);

    if (!group) {
      return res.status(404).json({
        message: "Customization group not found"
      });
    }

    return res.status(200).json({
      message: "Customization group deleted successfully",
      group
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error deleting customization group"
    });
  }
};

export const createCustomizationOption = async (
  req: Request,
  res: Response
) => {
  const { groupId, name, additionalPrice } = req.body;

  if (
    !groupId ||
    !name ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    return res.status(400).json({
      message: "Group ID and option name are required"
    });
  }

  if (
    additionalPrice === undefined ||
    !Number.isFinite(Number(additionalPrice)) ||
    Number(additionalPrice) < 0
  ) {
    return res.status(400).json({
      message: "Please provide a valid additional price"
    });
  }

  try {
    const option = await customizationService.createCustomizationOption(
      groupId,
      name.trim(),
      Number(additionalPrice)
    );

    return res.status(201).json({
      message: "Customization option created successfully",
      option
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error creating customization option"
    });
  }
};

export const updateCustomizationOption = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;
  const { name, additionalPrice } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid customization option ID"
    });
  }

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Option name is required"
    });
  }

  if (
    additionalPrice === undefined ||
    !Number.isFinite(Number(additionalPrice)) ||
    Number(additionalPrice) < 0
  ) {
    return res.status(400).json({
      message: "Please provide a valid additional price"
    });
  }

  try {
    const option = await customizationService.updateCustomizationOption(
      id,
      name.trim(),
      Number(additionalPrice)
    );

    if (!option) {
      return res.status(404).json({
        message: "Customization option not found"
      });
    }

    return res.status(200).json({
      message: "Customization option updated successfully",
      option
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating customization option"
    });
  }
};

export const changeCustomizationOptionAvailability = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;
  const { isAvailable } = req.body;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid customization option ID"
    });
  }

  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({
      message: "A valid availability status is required"
    });
  }

  try {
    const option =
      await customizationService.updateCustomizationOptionAvailability(
        id,
        isAvailable
      );

    if (!option) {
      return res.status(404).json({
        message: "Customization option not found"
      });
    }

    return res.status(200).json({
      message: "Customization option availability updated successfully",
      option
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error updating customization option availability"
    });
  }
};

export const deleteCustomizationOption = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return res.status(400).json({
      message: "Invalid customization option ID"
    });
  }

  try {
    const option = await customizationService.deleteCustomizationOption(id);

    if (!option) {
      return res.status(404).json({
        message: "Customization option not found"
      });
    }

    return res.status(200).json({
      message: "Customization option deleted successfully",
      option
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error deleting customization option"
    });
  }
};
