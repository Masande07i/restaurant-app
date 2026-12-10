import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

export const sql = neon(process.env.DATABASE_URL);

export const query = (text: string, params: any[] = []) => {
  return sql.query(text, params);
};

export const transaction = (queries: any[]) => {
  return sql.transaction(queries);
};

export const testDbConnection = async (): Promise<void> => {
  try {
    const result = await sql`SELECT NOW() AS current_time`;

    console.log("Database connection successful");
    console.log("Database time:", result[0].current_time);
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};


// import dotenv from "dotenv";
// import { neon } from "@neondatabase/serverless";

// dotenv.config();

// if (!process.env.DATABASE_URL) {
//   throw new Error("DATABASE_URL is missing");
// }

// const sql = neon(process.env.DATABASE_URL);

// export const query = (text: string, params: any[] = []) => {
//   return sql.query(text, params);
// };

// export const testDbConnection = async (): Promise<void> => {
//   try {
//     const result = await sql`SELECT NOW() AS current_time`;

//     console.log("Database connection successful");
//     console.log("Database time:", result[0].current_time);
//   } catch (error) {
//     console.error("Database connection failed:", error);
//     throw error;
//   }
// };
