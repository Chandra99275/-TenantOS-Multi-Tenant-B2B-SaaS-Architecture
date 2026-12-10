
import pg from "pg";
import env from "./env.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: env.DATABASE_URL,

  max: 20,
  min: 2,

  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,

  ssl: env.DB_SSL
    ? { rejectUnauthorized: true }
    : false,

  application_name: "tenantos-server",
});

// PostgreSQL connection error handling
pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

// Test database connection
export const connectDB = async () => {
  let client;

  try {
    client = await pool.connect();

    const result = await client.query(
      "SELECT NOW() AS current_time, current_database() AS database_name"
    );

    console.log("PostgreSQL connected successfully");
    console.log("Database:", result.rows[0].database_name);
    console.log("Database time:", result.rows[0].current_time);

    return true;
  } catch (error) {
    console.error("PostgreSQL connection failed:", error.message);
    throw error;
  } finally {
    client?.release();
  }
};

// Reusable query function
export const query = (text, params = []) => {
  return pool.query(text, params);
};

// Get a dedicated database client
export const getClient = async () => {
  return pool.connect();
};

// Graceful database shutdown
export const closeDB = async () => {
  try {
    await pool.end();
    console.log("PostgreSQL connection pool closed");
  } catch (error) {
    console.error("Error closing PostgreSQL pool:", error);
    throw error;
  }
};

export { pool };

export default pool;
