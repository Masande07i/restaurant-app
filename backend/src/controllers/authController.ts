import { Request, Response } from "express";
import {
  findUserByEmail,
  createUser,
  hashPassword,
} from "../services/authService";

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
