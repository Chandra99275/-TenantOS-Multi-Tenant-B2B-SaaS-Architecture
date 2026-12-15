
import mongoose from "mongoose";

import User from "../models/user.model.js";

// ============================================
// MONGODB RBAC MODELS
// ============================================

const createCollectionModel = (modelName, collectionName) => {
  if (mongoose.models[modelName]) {
    return mongoose.models[modelName];
  }

  const schema = new mongoose.Schema(
    {},
    {
      strict: false,
      collection: collectionName,
      versionKey: false,
    }
  );

  return mongoose.model(modelName, schema);
};

const UserRole = createCollectionModel(
  "UserRole",
  "user_roles"
);

const Role = createCollectionModel(
  "Role",
  "roles"
);

const RolePermission = createCollectionModel(
  "RolePermission",
  "role_permissions"
);

const Permission = createCollectionModel(
  "Permission",
  "permissions"
);

// ============================================
// ROLE NORMALIZATION
// ============================================

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

// ============================================
// GET AUTHENTICATED USER ID
// ============================================

const getUserId = (req) =>
  req.user?.userId ||
  req.user?.id ||
  req.user?._id ||
  null;

// ============================================
// GET AUTHENTICATED TENANT ID
// ============================================

const getTenantId = (req) =>
  req.user?.tenantId ||
  req.user?.tenant_id ||
  null;

// ============================================
// ID CANDIDATES
// ============================================

const getIdCandidates = (id) => {
  if (id === undefined || id === null || id === "") {
    return [];
  }

  const value = String(id);
  const candidates = [value];

  if (mongoose.isValidObjectId(value)) {
    candidates.push(
      new mongoose.Types.ObjectId(value)
    );
  }

  return candidates;
};

// ============================================
// EXTRACT UNIQUE DOCUMENT IDS
// ============================================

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

// ============================================
// LOAD USER ROLES
// ============================================

export const loadUserRoles = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const tenantId = getTenantId(req);

    if (!userId || !tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Always confirm that the user belongs to the
    // tenant encoded in the authenticated JWT.
    const user = await User.findOne({
      _id: userId,
      tenant_id: String(tenantId),
      status: "ACTIVE",
    })
      .select("role tenant_id")
      .lean();

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "User does not belong to this company.",
      });
    }

    // The company registration controller assigns
    // organization_admin directly to the first user.
    const directRole = normalizeRole(user.role);

    if (directRole) {
      req.user.roles = [directRole];
      req.user.primaryRole = directRole;

      return next();
    }

    // Support existing database-backed role assignments.
    const userIds = getIdCandidates(userId);
    const tenantIds = getIdCandidates(tenantId);

    const assignments = await UserRole.find({
      user_id: { $in: userIds },
      tenant_id: { $in: tenantIds },
    }).lean();

    if (!assignments.length) {
      req.user.roles = [];
      req.user.primaryRole = null;

      return next();
    }

    const roleIds = getUniqueIds(
      assignments,
      "role_id"
    );

    const roleIdCandidates = roleIds.flatMap(
      getIdCandidates
    );

    const roles = await Role.find({
      _id: { $in: roleIdCandidates },
    })
      .select("name")
      .lean();

    const normalizedRoles = [
      ...new Set(
        roles
          .map((role) => normalizeRole(role.name))
          .filter(Boolean)
      ),
    ];

    req.user.roles = normalizedRoles;
    req.user.primaryRole = normalizedRoles[0] || null;

    return next();
  } catch (error) {
    return next(error);
  }
};

// ============================================
// AUTHORIZE ROLES
// ============================================

export const authorizeRoles = (...allowedRoles) => {
  const normalizedAllowedRoles = allowedRoles.map(
    normalizeRole
  );

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const directRole = normalizeRole(req.user.role);

    const userRoles = [
      ...new Set([
        ...(req.user.roles || []).map(normalizeRole),
        ...(directRole ? [directRole] : []),
        ...(req.user.primaryRole
          ? [normalizeRole(req.user.primaryRole)]
          : []),
      ]),
    ];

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

// ============================================
// AUTHORIZE PERMISSIONS
// ============================================

export const authorizePermissions = (
  ...requiredPermissions
) => {
  return async (req, res, next) => {
    try {
      const userId = getUserId(req);
      const tenantId = getTenantId(req);

      if (!userId || !tenantId) {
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

      // Verify authenticated user and tenant membership.
      const user = await User.findOne({
        _id: userId,
        tenant_id: String(tenantId),
        status: "ACTIVE",
      })
        .select("role")
        .lean();

      if (!user) {
        return res.status(403).json({
          success: false,
          message: "Company access denied.",
        });
      }

      const userRole = normalizeRole(user.role);

      // Organization administrator receives full
      // organization-level access.
      //
      // Platform administrator is deliberately NOT
      // included here. Platform authorization is separate.
      if (userRole === "organization_admin") {
        return next();
      }

      // Find role assignments belonging to this tenant.
      const userIds = getIdCandidates(userId);
      const tenantIds = getIdCandidates(tenantId);

      const assignments = await UserRole.find({
        user_id: { $in: userIds },
        tenant_id: { $in: tenantIds },
      }).lean();

      const roleIds = getUniqueIds(
        assignments,
        "role_id"
      );

      const roleIdCandidates = roleIds.flatMap(
        getIdCandidates
      );

      // Direct user roles are supported as well.
      const roleNames = new Set(
        userRole ? [userRole] : []
      );

      if (roleIdCandidates.length) {
        const roles = await Role.find({
          _id: { $in: roleIdCandidates },
        })
          .select("name")
          .lean();

        roles.forEach((role) => {
          const normalized = normalizeRole(role.name);

          if (normalized) {
            roleNames.add(normalized);
          }
        });
      }

      if (!roleNames.size) {
        return res.status(403).json({
          success: false,
          message: "No roles assigned to this user.",
        });
      }

      // Load permission assignments.
      const rolePermissionAssignments =
        roleIdCandidates.length
          ? await RolePermission.find({
              role_id: { $in: roleIdCandidates },
            }).lean()
          : [];

      const permissionIds = getUniqueIds(
        rolePermissionAssignments,
        "permission_id"
      );

      const permissionIdCandidates =
        permissionIds.flatMap(getIdCandidates);

      const permissions = permissionIdCandidates.length
        ? await Permission.find({
            _id: { $in: permissionIdCandidates },
          })
            .select("name")
            .lean()
        : [];

      const userPermissions = new Set(
        permissions.map((permission) =>
          String(permission.name)
        )
      );

      const hasAllPermissions = requiredPermissions.every(
        (permission) =>
          userPermissions.has(permission)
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

// ============================================
// PLATFORM ADMIN AUTHORIZATION
// ============================================

export const authorizePlatformAdmin = (
  ...allowedRoles
) => {
  const platformRoles = allowedRoles.length
    ? allowedRoles
    : ["platform_admin"];

  return authorizeRoles(...platformRoles);
};

// ============================================
// DEFAULT EXPORT
// ============================================

export default authorizeRoles;
