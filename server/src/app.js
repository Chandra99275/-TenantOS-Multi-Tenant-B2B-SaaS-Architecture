
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import env from "./config/env.js";
import apiRoutes from "./routes/index.js";

import {
  notFound,
  errorHandler,
} from "./middleware/error.middleware.js";

const app = express();

// --------------------------------------------------
// TRUST PROXY
// --------------------------------------------------

if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// --------------------------------------------------
// CORS CONFIGURATION
// --------------------------------------------------

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  env.CLIENT_URL,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`CORS blocked for origin: ${origin}`)
    );
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
  ],

  optionsSuccessStatus: 204,
};

// CORS must run before routes and rate limiting.
app.use(cors(corsOptions));

// Handle browser preflight requests.
app.options(/.*/, cors(corsOptions));

// --------------------------------------------------
// SECURITY HEADERS
// --------------------------------------------------

app.use(helmet());

// --------------------------------------------------
// REQUEST BODY PARSING
// --------------------------------------------------

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// --------------------------------------------------
// COOKIE PARSER
// --------------------------------------------------

app.use(cookieParser());

// --------------------------------------------------
// GENERAL API RATE LIMITING
// --------------------------------------------------

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 200,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },

  handler: (req, res, next, options) => {
    return res.status(options.statusCode).json(
      options.message
    );
  },
});

// Apply rate limiting to API endpoints.
app.use("/api", apiLimiter);

// --------------------------------------------------
// HEALTH CHECK
// --------------------------------------------------

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "TenantOS API is running",
    environment: env.NODE_ENV,
    database: "MongoDB",
    timestamp: new Date().toISOString(),
  });
});

// --------------------------------------------------
// API VERSION 1 ROUTES
// --------------------------------------------------

app.use("/api/v1", apiRoutes);

// --------------------------------------------------
// NOT FOUND HANDLER
// --------------------------------------------------

app.use(notFound);

// --------------------------------------------------
// CENTRALIZED ERROR HANDLER
// --------------------------------------------------

app.use(errorHandler);

// --------------------------------------------------
// EXPORT APPLICATION
// --------------------------------------------------

export default app;
