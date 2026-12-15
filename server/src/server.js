
import app from "./app.js";
import env from "./config/env.js";

import {
  connectDB,
  closeDB,
} from "./config/db.js";

let server;
let isShuttingDown = false;

// ============================================
// START TENANTOS SERVER
// ============================================

const startServer = async () => {
  try {
    // Connect to MongoDB before starting Express.
    await connectDB();

    console.log("MongoDB connected successfully");

    // Start Express server.
    server = app.listen(env.PORT, () => {
      console.log("--------------------------------------");
      console.log("       TenantOS Backend Server");
      console.log("--------------------------------------");
      console.log(`Environment : ${env.NODE_ENV || "development"}`);
      console.log(`Database    : MongoDB`);
      console.log(`Port        : ${env.PORT}`);
      console.log(`API         : http://localhost:${env.PORT}/api/v1`);
      console.log(`Health      : http://localhost:${env.PORT}/api/health`);
      console.log("--------------------------------------");
    });

    server.on("error", (error) => {
      console.error("HTTP Server Error:", error);

      shutdown("SERVER_ERROR", 1);
    });

  } catch (error) {
    console.error(
      "Failed to start TenantOS server:",
      error.message
    );

    try {
      await closeDB();
    } catch (closeError) {
      console.error(
        "MongoDB cleanup failed:",
        closeError.message
      );
    }

    process.exit(1);
  }
};

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(
    `\n${signal} received. Shutting down TenantOS...`
  );

  try {
    // Stop accepting new HTTP requests.
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    // Close MongoDB connection.
    await closeDB();

    console.log("--------------------------------------");
    console.log("TenantOS shutdown completed");
    console.log("HTTP server closed");
    console.log("MongoDB connection closed");
    console.log("--------------------------------------");

    process.exit(exitCode);

  } catch (error) {
    console.error("Shutdown error:", error);

    process.exit(1);
  }
};

// ============================================
// PROCESS SIGNAL HANDLERS
// ============================================

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

// ============================================
// UNHANDLED PROMISE REJECTIONS
// ============================================

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Promise Rejection:", error);

  shutdown("UNHANDLED_REJECTION", 1);
});

// ============================================
// UNCAUGHT EXCEPTIONS
// ============================================

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);

  shutdown("UNCAUGHT_EXCEPTION", 1);
});

// ============================================
// START APPLICATION
// ============================================

startServer();
