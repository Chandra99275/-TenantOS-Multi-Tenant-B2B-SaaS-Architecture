
import mongoose from "../config/db.js";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";

const SALT_ROUNDS = 12;

// ============================================
// HELPER: FORMAT USER RESPONSE
// ============================================
const formatUser = (user) => {
  if (!user) return null;

  const data = user.toObject ? user.toObject() : user;

  return {
    id: String(data._id || data.id),

    tenant_id: data.tenant_id,

    username: data.username,

    first_name: data.first_name,

    last_name: data.last_name,

    email: data.email,

    // System-level role
    role: data.role || "employee",

    // Organization assigned position
    roleId: data.roleId || null,

    roleName: data.roleName || "Employee",

    // Invitation tracking
    invitationId: data.invitationId
      ? String(data.invitationId)
      : null,

    status: data.status,

    created_at: data.created_at,

    ...(data.updated_at
      ? { updated_at: data.updated_at }
      : {}),
  };
};

// ============================================
// HELPER: GET CURRENT TENANT ID
// ============================================
const getTenantId = (req) =>
  req.tenant?.id ||
  req.tenant?.tenantId ||
  req.user?.tenantId ||
  req.user?.tenant_id ||
  req.tenantId ||
  null;

// ============================================
// GET ALL USERS IN CURRENT TENANT
// ============================================
export const getUsers = async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required.",
      });
    }

    const page = Math.max(
      1,
      Number(req.query.page) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const offset = (page - 1) * limit;

    const filter = {
      tenant_id: String(tenantId),
    };

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password_hash")
        .sort({ created_at: -1 })
        .skip(offset)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users: users.map(formatUser),

        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================
// GET USER BY ID
// ============================================
export const getUserById = async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      tenant_id: String(tenantId),
    })
      .select("-password_hash")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================
// CREATE USER
// ============================================
export const createUser = async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);

    const {
      firstName,
      lastName,
      email,
      password,
      username,
      roleId,
      roleName,
    } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required.",
      });
    }

    if (
      !firstName ||
      !lastName ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      typeof email !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid user details.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Email is globally unique.
    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    const normalizedUsername =
      typeof username === "string" && username.trim()
        ? username.trim()
        : normalizedEmail.split("@")[0];

    const user = await User.create({
      tenant_id: String(tenantId),

      username: normalizedUsername,

      first_name: firstName.trim(),

      last_name: lastName.trim(),

      email: normalizedEmail,

      password_hash: passwordHash,

      // System role
      role: "employee",

      // Organization position
      roleId: roleId ? String(roleId) : null,

      roleName:
        typeof roleName === "string" && roleName.trim()
          ? roleName.trim()
          : "Employee",

      status: "ACTIVE",
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or username already exists.",
      });
    }

    return next(error);
  }
};

// ============================================
// UPDATE USER
// ============================================
export const updateUser = async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);

    const {
      firstName,
      lastName,
      status,
      roleId,
      roleName,
    } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const allowedStatuses = [
      "ACTIVE",
      "INACTIVE",
      "SUSPENDED",
    ];

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid user status.",
      });
    }

    if (
      firstName !== undefined &&
      (
        typeof firstName !== "string" ||
        !firstName.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "First name cannot be empty.",
      });
    }

    if (
      lastName !== undefined &&
      typeof lastName !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid last name.",
      });
    }

    if (
      roleName !== undefined &&
      (
        typeof roleName !== "string" ||
        !roleName.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid position name.",
      });
    }

    const updates = {};

    if (firstName !== undefined) {
      updates.first_name = firstName.trim();
    }

    if (lastName !== undefined) {
      updates.last_name = lastName.trim();
    }

    if (status !== undefined) {
      updates.status = status;
    }

    if (roleId !== undefined) {
      updates.roleId = roleId ? String(roleId) : null;
    }

    if (roleName !== undefined) {
      updates.roleName = roleName.trim();
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        tenant_id: String(tenantId),
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password_hash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================
// DEACTIVATE USER
// ============================================
export const deactivateUser = async (req, res, next) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        tenant_id: String(tenantId),
      },
      {
        $set: {
          status: "INACTIVE",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password_hash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deactivated successfully.",
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================
// BACKWARD COMPATIBILITY
// ============================================
export const deleteUser = deactivateUser;
