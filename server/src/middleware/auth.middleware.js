
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import env from "../config/env.js";

// ============================================
// AUTHENTICATE USER
// ============================================
export const authenticate = async (req, res, next) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, env.JWT_SECRET);

    const userId = decoded.userId || decoded.id;
    const tenantId = decoded.tenantId;

    if (!userId || !tenantId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication payload.",
      });
    }

    // Find user inside the specified tenant
    const user = await User.findOne({
      _id: userId,
      tenant_id: String(tenantId),
    }).select("-password_hash");

    // Check user existence
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Check account status
    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or suspended.",
      });
    }

    // Attach authenticated user to request
    req.user = {
      id: user._id.toString(),
      userId: user._id.toString(),
      tenantId: user.tenant_id,
      tenant_id: user.tenant_id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      status: user.status,
    };

    return next();
  } catch (error) {
    // JWT errors
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message:
          error.name === "TokenExpiredError"
            ? "Authentication token has expired."
            : "Invalid authentication token.",
      });
    }

    // Invalid MongoDB ObjectId
    if (error.name === "CastError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    return next(error);
  }
};

// ============================================
// OPTIONAL AUTHENTICATION
// ============================================
export const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Continue without authentication
  if (!authHeader) {
    return next();
  }

  // Authenticate if token is supplied
  return authenticate(req, res, next);
};

// ============================================
// DEFAULT EXPORT
// ============================================
export default authenticate;
