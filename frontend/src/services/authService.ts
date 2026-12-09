import { api } from "./api";
import {
  LoginData,
  RegisterData,
  AuthResponse,
  User,
} from "../types/auth";

export const loginUser = async (
  loginData: LoginData
): Promise<AuthResponse> => {
  return api("/auth/login", {
    method: "POST",
    body: JSON.stringify(loginData),
  });
};

export const registerUser = async (
  registerData: RegisterData
): Promise<{ message: string; user: User }> => {
  return api("/auth/register", {
    method: "POST",
    body: JSON.stringify(registerData),
  });
};