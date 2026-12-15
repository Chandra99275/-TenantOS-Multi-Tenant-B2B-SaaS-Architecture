
import mongoose from "mongoose";
import env from "./env.js";

// ============================================
// CONNECT TO MONGODB
// ============================================

export const connectDB = async () => {
  try {
    const mongoUri = env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("====================================");
    console.log("MongoDB Connected Successfully");
    console.log(`Database: ${mongoose.connection.name}`);
    console.log("====================================");

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

// ============================================
// CLOSE MONGODB CONNECTION
// ============================================

export const closeDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB Connection Closed");
    }
  } catch (error) {
    console.error("MongoDB Close Error:", error.message);
    throw error;
  }
};

// Default export
export default connectDB;
