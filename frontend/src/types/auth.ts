export interface User {
  id: string;
  first_name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
  role: "customer" | "admin";
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  surname: string;
  email: string;
  password: string;
  contactNumber: string;
  address: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}