import { query } from "../config/database";

export const findUserByEmail = async (email: string) => {
  const result = await query(
    "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
    [email]
  );

  return result[0] || null;
};


export const createUser = async (
  username: string,
  email: string,
  hashedPassword: string
) => {
  const result = await query(
    `INSERT INTO users (username, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, role, created_at`,
    [username, email, hashedPassword]
  );

  return result[0];
};

