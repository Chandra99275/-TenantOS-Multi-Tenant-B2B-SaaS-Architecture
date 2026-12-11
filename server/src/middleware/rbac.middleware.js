
import mongoose from "../config/db.js";

// MongoDB models.
// These use the existing collection names from your PostgreSQL design.
const createCollectionModel = (modelName, collectionName) => {
  const schema = new mongoose.Schema(
    {},
    {
      strict: false,
      collection: collectionName,
      versionKey: false,
    }
  );

  return mongoose.models[modelName] ||
    mongoose.model(modelName, schema);
};

const UserRole = createCollectionModel("UserRole", "user_roles");
const Role = createCollectionModel("Role", "roles");
const RolePermission = createCollectionModel(
  "RolePermission",
  "role_permissions"
);
const Permission = createCollectionModel(
  "Permission",
  "permissions"
);

// Normalize role names.
const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_");

// Convert an ID into possible MongoDB ID formats.
const getIdCandidates = (id) => {
  if (!id) return [];

  const value = String(id);
  const candidates = [value];

  if (mongoose.isValidObjectId(value)) {
    candidates.push(new mongoose.Types.ObjectId(value));
  }

  return candidates;
};

// Extract unique IDs from MongoDB documents.
const getUniqueIds = (documents, field) => {
  const ids = new Map();

  for (const document of documents) {
    const value = document[field];

    if (value !== undefined && value !== null) {
      ids.set(String(value), value);
    }
  }

  return [...ids.values()];
};

// Load user roles from MongoDB.
export const loadUserRoles = async (req, res, next) => {
  try {
    if (!req.user?.id || !req.user?.tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const userIds = getIdCandidates(req.user.id);
    const tenantIds = getIdCandidates(req.user.tenantId);

    const userRoleAssignments = await UserRole.find({
      user_id: { $in: userIds },
      tenant_id: { $in: tenantIds },
    }).lean();

    if (!userRoleAssignments.length) {
      req.user.roles = [];
      req.user.primaryRole = null;
      return next();
    }

    const roleIds = getUniqueIds(userRoleAssignments, "role_id");
    const roleIdCandidates = roleIds.flatMap(getIdCandidates);

    const roles = await Role.find({
      _id: { $in: roleIdCandidates },
    })
      .select("name")
      .lean();

    req.user.roles = roles
      .map((role) => normalizeRole(role.name))
      .filter(Boolean);

    req.user.primaryRole = req.user.roles[0] || null;

    return next();
  } catch (error) {
    return next(error);
  }
};

// Check whether the user has at least one allowed role.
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

    return next();
  };
};

// Check permissions from MongoDB.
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

      const userIds = getIdCandidates(req.user.id);
      const tenantIds = getIdCandidates(req.user.tenantId);

      // Find the user's role assignments for this tenant.
      const userRoleAssignments = await UserRole.find({
        user_id: { $in: userIds },
        tenant_id: { $in: tenantIds },
      }).lean();

      if (!userRoleAssignments.length) {
        return res.status(403).json({
          success: false,
          message: "Insufficient permissions.",
          requiredPermissions,
        });
      }

      const roleIds = getUniqueIds(userRoleAssignments, "role_id");
      const roleIdCandidates = roleIds.flatMap(getIdCandidates);

      // Find permissions assigned to those roles.
      const rolePermissionAssignments = await RolePermission.find({
        role_id: { $in: roleIdCandidates },
      }).lean();

      if (!rolePermissionAssignments.length) {
        return res.status(403).json({
          success: false,
          message: "Insufficient permissions.",
          requiredPermissions,
        });
      }

      const permissionIds = getUniqueIds(
        rolePermissionAssignments,
        "permission_id"
      );

      const permissionIdCandidates =
        permissionIds.flatMap(getIdCandidates);

      const permissions = await Permission.find({
        _id: { $in: permissionIdCandidates },
      })
        .select("name")
        .lean();

      const userPermissions = new Set(
        permissions.map((permission) => permission.name)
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

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

// Check whether the authenticated user is a platform administrator.
export const authorizePlatformAdmin = (...allowedRoles) => {
  const platformRoles = allowedRoles.length
    ? allowedRoles
    : ["platform_admin"];

  return authorizeRoles(...platformRoles);
};

export default authorizeRoles;
