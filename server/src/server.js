
import "dotenv/config";

import app from "./app.js";
import env from "./config/env.js";

import {
  connectDB,
  closeDB,
} from "./config/db.js";

let server;
let isShuttingDown = false;

// ============================================
// LOGGER
// ============================================

const timestamp = () => new Date().toISOString();

const log = {
  info: (...args) =>
    console.log(`[${timestamp()}] [INFO]`, ...args),

  success: (...args) =>
    console.log(`[${timestamp()}] [SUCCESS]`, ...args),

  warn: (...args) =>
    console.warn(`[${timestamp()}] [WARN]`, ...args),

  error: (...args) =>
    console.error(`[${timestamp()}] [ERROR]`, ...args),

  debug: (...args) => {
    if (env.NODE_ENV !== "production") {
      console.log(`[${timestamp()}] [DEBUG]`, ...args);
    }
  },
};

// ============================================
// HTTP REQUEST LOGGING
// ============================================

// Logs every request and its final response.
// Register this middleware in app.js before routes
// if you want request-level logs.

export const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  log.info(
    `--> ${req.method} ${req.originalUrl}`,
    `IP: ${req.ip || "unknown"}`
  );

  res.on("finish", () => {
    const duration =
      Number(process.hrtime.bigint() - startTime) / 1e6;

    const status = res.statusCode;

    const message =
      `<-- ${req.method} ${req.originalUrl}` +
      ` | Status: ${status}` +
      ` | Duration: ${duration.toFixed(2)}ms`;

    if (status >= 500) {
      log.error(message);
    } else if (status >= 400) {
      log.warn(message);
    } else {
      log.success(message);
    }
  });

  next();
};

// ============================================
// START TENANTOS SERVER
// ============================================

const startServer = async () => {
  try {
    log.info("Starting TenantOS backend...");

    // Validate configuration.
    if (!env.PORT) {
      throw new Error("PORT is not configured.");
    }

    if (!env.MONGODB_URI) {
      log.warn(
        "MONGODB_URI is not exposed through env config. " +
        "Check config/env.js."
      );
    }

    log.info("Environment:", env.NODE_ENV || "development");
    log.info("Port:", env.PORT);

    // Connect MongoDB.
    log.info("Connecting to MongoDB...");

    await connectDB();

    log.success("MongoDB connected successfully");

    // Start Express.
    server = app.listen(env.PORT, () => {
      console.log("");
      console.log("==============================================");
      console.log("          TENANTOS BACKEND SERVER");
      console.log("==============================================");

      log.success("Server started successfully");
      log.info("Environment :", env.NODE_ENV || "development");
      log.info("Database    : MongoDB");
      log.info("Port        :", env.PORT);
      log.info(
        "API         : http://localhost:" + env.PORT + "/api/v1"
      );
      log.info(
        "Health      : http://localhost:" + env.PORT + "/api/health"
      );

      console.log("----------------------------------------------");
      log.success("Multi-tenant application initialized");
      log.success("Organization email configuration enabled");
      log.success("Invitation management initialized");
      console.log("==============================================");
      console.log("");
    });

    server.on("error", (error) => {
      log.error("HTTP Server Error:", error);

      shutdown("SERVER_ERROR", 1);
    });

    server.on("listening", () => {
      log.debug("HTTP server listening event received");
    });

  } catch (error) {
    log.error("Failed to start TenantOS server:", error);

    try {
      await closeDB();
      log.info("MongoDB connection cleaned up");
    } catch (closeError) {
      log.error("MongoDB cleanup failed:", closeError);
    }

    process.exit(1);
  }
};

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    log.warn("Shutdown already in progress");
    return;
  }

  isShuttingDown = true;

  log.warn(`${signal} received. Shutting down TenantOS...`);

  try {
    // Stop accepting new HTTP requests.
    if (server) {
      log.info("Closing HTTP server...");

      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });

      log.success("HTTP server closed");
    }

    // Close MongoDB.
    log.info("Closing MongoDB connection...");

    await closeDB();

    log.success("MongoDB connection closed");

    console.log("");
    console.log("==============================================");
    log.success("TenantOS shutdown completed");
    console.log("==============================================");

    process.exit(exitCode);

  } catch (error) {
    log.error("Shutdown error:", error);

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
  log.error("Unhandled Promise Rejection:", error);

  shutdown("UNHANDLED_REJECTION", 1);
});

// ============================================
// UNCAUGHT EXCEPTIONS
// ============================================

process.on("uncaughtException", (error) => {
  log.error("Uncaught Exception:", error);

  shutdown("UNCAUGHT_EXCEPTION", 1);
});

// ============================================
// START APPLICATION
// ============================================

startServer();
