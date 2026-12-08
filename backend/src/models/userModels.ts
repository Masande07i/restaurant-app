import { query } from "../config/database";

export const createUsersTable = async () => {
  const sql = `
    CREATE TABLE if not exists users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    payment_method_id VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`

  await query(sql);
};

// {
//   "firstName": "John",
//   "surname": "Doe",
//   "email": "john.doe@example.com",
//   "password": "Test12345!",
//   "contactNumber": "0712345678",
//   "address": "Pietermaritzburg, South Africa"
// }
