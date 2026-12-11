
import mongoose from "mongoose";
import env from "./env.js";

// ============================================
// MONGODB CONNECTION
// ============================================
export const connectDB = async () => {
  try {
    if (!env.DATABASE_URL) {
      throw new Error("DATABASE_URL is missing from .env");
    }

    await mongoose.connect(env.DATABASE_URL, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log("\n==================================");
    console.log(" MongoDB Connected Successfully");
    console.log("==================================");
    console.log("Database:", mongoose.connection.name);
    console.log("Host:", mongoose.connection.host);
    console.log("==================================\n");

    return true;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

// ============================================
// DATABASE CONNECTION STATUS
// ============================================
export const isDBConnected = () => {
  return mongoose.connection.readyState === 1;
};

// ============================================
// GRACEFUL DATABASE SHUTDOWN
// ============================================
export const closeDB = async () => {
  try {
    await mongoose.disconnect();
    console.log("MongoDB connection closed successfully.");
  } catch (error) {
    console.error("MongoDB shutdown failed:", error.message);
    throw error;
  }
};

// ============================================
// DEFAULT EXPORT
// ============================================
export default mongoose;
