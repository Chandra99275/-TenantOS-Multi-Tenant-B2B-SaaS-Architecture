
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import env from "../config/env.js";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const userId = decoded.userId || decoded.id;
    const tenantId = decoded.tenantId;

    if (!userId || !tenantId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication payload.",
      });
    }

    const result = await query(
      `SELECT
         u.id,
         u.tenant_id,
         u.email,
         u.first_name,
         u.last_name,
         u.status
       FROM users u
       WHERE u.id = $1
         AND u.tenant_id = $2
       LIMIT 1`,
      [userId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    const user = result.rows[0];

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or suspended.",
      });
    }

    req.user = {
      id: user.id,
      userId: user.id,
      tenantId: user.tenant_id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    next();
  } catch (error) {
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

    next(error);
  }
};

// Optional authentication
export const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next();
  }

  return authenticate(req, res, next);
};

export default authenticate;
