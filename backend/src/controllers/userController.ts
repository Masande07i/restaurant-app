import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import { findUserById ,findUserByEmail,updateUserProfile} from "../services/authService";

export const getProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

    const user = await findUserById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      message: "Failed to retrieve profile",
    });
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.id;

    const {
      firstName,
      surname,
      email,
      contactNumber,
      address,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

    if (
      !firstName ||
      !surname ||
      !email ||
      !contactNumber ||
      !address
    ) {
      return res.status(400).json({
        message: "All profile fields are required",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser && existingUser.id !== userId) {
      return res.status(409).json({
        message: "Email is already in use",
      });
    }

    const updatedUser = await updateUserProfile(
      userId,
      firstName,
      surname,
      email,
      contactNumber,
      address
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      message: "Failed to update profile",
    });
  }
};
