import app from "./app.js";

import env from "./config/env.js";

import {
  connectDB,
  closeDB,
} from "./config/db.js";

let server;

const startServer = async () => {
  try {
    // Connect to PostgreSQL
    await connectDB();

    console.log("PostgreSQL connected successfully");

    // Start Express server
    server = app.listen(env.PORT, () => {
      console.log("--------------------------------------");
      console.log("       TenantOS Backend Server");
      console.log("--------------------------------------");
      console.log(`Environment : ${env.NODE_ENV}`);
      console.log(`Port        : ${env.PORT}`);
      console.log(`API         : http://localhost:${env.PORT}/api/v1`);
      console.log(`Health      : http://localhost:${env.PORT}/api/health`);
      console.log("--------------------------------------");
    });
  } catch (error) {
    console.error("Failed to start TenantOS server:", error.message);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down TenantOS...`);

  if (server) {
    server.close(async () => {
      try {
        await closeDB();
        console.log("HTTP server and database connections closed");
        process.exit(0);
      } catch (error) {
        console.error("Shutdown error:", error);
        process.exit(1);
      }
    });
  } else {
    try {
      await closeDB();
    } finally {
      process.exit(0);
    }
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Handle unexpected errors
process.on("unhandledRejection", (error) => {
  console.error("Unhandled Promise Rejection:", error);

  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

startServer();