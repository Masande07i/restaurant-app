import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token is required",
      });
    }

    const token = authHeader.split(" ")[1];

console.log("Authorization header:", authHeader.substring(0, 20));
console.log("Token sections:", token?.split(".").length);

const decoded = jwt.verify(
  token,
  process.env.JWT_SECRET as string
) as { id: string; role: string };
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
 } catch (error) {
  console.error("JWT verification error:", error);

  return res.status(401).json({
    message: "Invalid or expired authentication token",
  });
}
};


export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Please log in first",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin only.",
    });
  }

  next();
};