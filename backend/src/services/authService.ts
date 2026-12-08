import { query } from "../config/database";
import bcrypt from "bcryptjs";

export const findUserByEmail = async (email: string) => {
  const result = await query(
    "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
    [email]
  );

  return result[0] || null;
};



export const createUser = async (
  firstName: string,
  surname: string,
  email: string,
  hashedPassword: string,
  contactNumber: string,
  address: string
) => {
  const result = await query(
    `INSERT INTO users (
      first_name,
      surname,
      email,
      password,
      contact_number,
      address
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, first_name, surname, email, contact_number, address, role, created_at`,
    [firstName, surname, email, hashedPassword, contactNumber, address]
  );

  return result[0];
};


export const hashPassword = async (password: string) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};


export const comparePassword = async (
  password: string,
  hashedPassword: string
) => {
  return bcrypt.compare(password, hashedPassword);
};


export const findUserById = async (id: string) => {
  const result = await query(
    `SELECT 
      id,
      first_name,
      surname,
      email,
      contact_number,
      address,
      role,
      created_at,
      updated_at
    FROM users
    WHERE id = $1`,
    [id]
  );

  return result[0] || null;
};


export const updateUserProfile = async (
  id: string,
  firstName: string,
  surname: string,
  email: string,
  contactNumber: string,
  address: string
) => {
  const result = await query(
    `UPDATE users
     SET first_name = $1,
         surname = $2,
         email = $3,
         contact_number = $4,
         address = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING id, first_name, surname, email,
               contact_number, address, role,
               created_at, updated_at`,
    [firstName, surname, email, contactNumber, address, id]
  );

  return result[0] || null;
};





