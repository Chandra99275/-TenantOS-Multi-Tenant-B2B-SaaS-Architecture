
import { query } from "../config/db.js";

// Normalize role names
const normalizeRole = (role) =>
  String(role).trim().toLowerCase().replace(/-/g, "_");

// Load user roles from PostgreSQL
export const loadUserRoles = async (req, res, next) => {
  try {
    if (!req.user?.id || !req.user?.tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await query(
      `SELECT r.id, r.name
       FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = $1
         AND ur.tenant_id = $2`,
      [req.user.id, req.user.tenantId]
    );

    req.user.roles = result.rows.map((row) =>
      normalizeRole(row.name)
    );

    req.user.primaryRole = req.user.roles[0] || null;

    next();
  } catch (error) {
    next(error);
  }
};

// Check whether the user has at least one allowed role
export const authorizeRoles = (...allowedRoles) => {
  const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const userRoles = (req.user.roles || []).map(normalizeRole);

    const hasPermission = userRoles.some((role) =>
      normalizedAllowedRoles.includes(role)
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};

// Check permissions from PostgreSQL
export const authorizePermissions = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user?.id || !req.user?.tenantId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      if (!requiredPermissions.length) {
        return res.status(500).json({
          success: false,
          message: "No permissions configured for this route.",
        });
      }

      const result = await query(
        `SELECT DISTINCT p.name
         FROM user_roles ur
         INNER JOIN role_permissions rp
           ON rp.role_id = ur.role_id
         INNER JOIN permissions p
           ON p.id = rp.permission_id
         WHERE ur.user_id = $1
           AND ur.tenant_id = $2`,
        [req.user.id, req.user.tenantId]
      );

      const userPermissions = new Set(
        result.rows.map((row) => row.name)
      );

      const hasAllPermissions = requiredPermissions.every(
        (permission) => userPermissions.has(permission)
      );

      if (!hasAllPermissions) {
        return res.status(403).json({
          success: false,
          message: "Insufficient permissions.",
          requiredPermissions,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Check whether the authenticated user is a platform administrator
export const authorizePlatformAdmin = (...allowedRoles) => {
  const platformRoles = allowedRoles.length
    ? allowedRoles
    : ["platform_admin"];

  return authorizeRoles(...platformRoles);
};

export default authorizeRoles;
