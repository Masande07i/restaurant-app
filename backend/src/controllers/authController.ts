import { Request, Response } from "express";
import {
  findUserByEmail,
  createUser,
  hashPassword,
} from "../services/authService";
import jwt from "jsonwebtoken";
import { comparePassword } from "../services/authService";
import { AuthRequest } from "../middleware/authMiddleware";
import { findUserById } from "../services/authService";

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await comparePassword(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        surname: user.surname,
        email: user.email,
        contact_number: user.contact_number,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Something went wrong during login",
    });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      surname,
      email,
      password,
      contactNumber,
      address,
    } = req.body;

    if (
      !firstName ||
      !surname ||
      !email ||
      !password ||
      !contactNumber ||
      !address
    ) {
      return res.status(400).json({
        message: "All registration fields are required",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const hashedPassword = await hashPassword(password);

    const user = await createUser(
      firstName,
      surname,
      email,
      hashedPassword,
      contactNumber,
      address
    );

    return res.status(201).json({
      message: "Registration successful",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Something went wrong during registration",
    });
  }
};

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