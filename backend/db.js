import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL muhit o'zgaruvchisi talab qilinadi.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Sodda query helper — original loyihadagi kabi
export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}