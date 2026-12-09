import { createAsyncThunk } from "@reduxjs/toolkit";
import { loginUser, registerUser } from "../../services/authService";
import { saveAuthData } from "../../services/storageService";
import { LoginData, RegisterData } from "../../types/auth";
import { getAuthData } from "../../services/storageService";
import { User } from "../../types/auth";

export const login = createAsyncThunk(
  "auth/login",
  async (loginData: LoginData, { rejectWithValue }) => {
    try {
      const response = await loginUser(loginData);

      await saveAuthData(
        JSON.stringify({
          user: response.user,
          token: response.token,
        })
      );

      return response;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Login failed"
      );
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (registerData: RegisterData, { rejectWithValue }) => {
    try {
      return await registerUser(registerData);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Registration failed"
      );
    }
  }
);

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const savedData = await getAuthData();

      if (!savedData) {
        return null;
      }

      const session = JSON.parse(savedData) as {
        user: User;
        token: string;
      };

      return session;
    } catch (error) {
      return rejectWithValue("Failed to restore session");
    }
  }
);