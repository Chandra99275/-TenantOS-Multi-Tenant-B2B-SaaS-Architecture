
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import Tenant from "../models/tenant.model.js";
import env from "../config/env.js";

const SALT_ROUNDS = 12;

const COMPANY_SIZES = [
  "startup",
  "small",
  "medium",
  "large",
  "enterprise",
];

// ============================================
// NORMALIZE COMPANY SLUG
// ============================================

const generateSlug = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// ============================================
// GENERATE JWT TOKEN
// ============================================

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id.toString(),
      tenantId: user.tenant_id,
      email: user.email,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN || "8h",
    }
  );
};

// ============================================
// FORMAT USER RESPONSE
// ============================================

const formatUser = (user) => {
  return {
    id: user._id.toString(),
    tenant_id: user.tenant_id,
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: user.role,
    status: user.status,
    created_at: user.created_at,
  };
};

// ============================================
// FORMAT TENANT RESPONSE
// ============================================

const formatTenant = (tenant) => {
  return {
    id: tenant._id.toString(),
    name: tenant.name,
    slug: tenant.slug,
    company_size: tenant.company_size,
    member_count: tenant.member_count,
    status: tenant.status,
    created_at: tenant.created_at,
  };
};

// ============================================
// COMPANY REGISTRATION
// ============================================

export const register = async (req, res, next) => {
  let createdTenant = null;

  try {
    const {
      username,
      name,
      email,
      password,
      companyName,
      tenantName,
      tenantSlug,
      companySize,
      memberCount,
    } = req.body;

    const normalizedUsername = String(
      username || name || ""
    ).trim();

    const normalizedCompanyName = String(
      companyName || tenantName || ""
    ).trim();

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    const normalizedSlug = generateSlug(
      tenantSlug || normalizedCompanyName
    );

    const normalizedCompanySize = String(
      companySize || "small"
    )
      .trim()
      .toLowerCase();

    const normalizedMemberCount = Number(memberCount);

    // ----------------------------------------
    // VALIDATION
    // ----------------------------------------

    if (
      !normalizedUsername ||
      !normalizedCompanyName ||
      !normalizedEmail ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Username, email, password and company name are required.",
      });
    }

    if (normalizedUsername.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Username must contain at least 2 characters.",
      });
    }

    if (normalizedUsername.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Username cannot exceed 50 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!normalizedSlug) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid company name.",
      });
    }

    if (!COMPANY_SIZES.includes(normalizedCompanySize)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid company size.",
      });
    }

    if (
      !Number.isInteger(normalizedMemberCount) ||
      normalizedMemberCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Member count must be a positive whole number.",
      });
    }

    // ----------------------------------------
    // CHECK COMPANY SLUG
    // ----------------------------------------

    const existingTenant = await Tenant.findOne({
      slug: normalizedSlug,
    }).lean();

    if (existingTenant) {
      return res.status(409).json({
        success: false,
        message:
          "This company workspace name is already registered. Please use a different company name.",
      });
    }

    // ----------------------------------------
    // HASH PASSWORD
    // ----------------------------------------

    const hashedPassword = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    // ----------------------------------------
    // CREATE NEW COMPANY / TENANT
    // ----------------------------------------

    createdTenant = await Tenant.create({
      name: normalizedCompanyName,
      slug: normalizedSlug,
      company_size: normalizedCompanySize,
      member_count: normalizedMemberCount,
      status: "ACTIVE",
    });

    const tenantId = createdTenant._id.toString();

    // ----------------------------------------
    // CREATE COMPANY ADMIN
    // ----------------------------------------

    const user = await User.create({
      tenant_id: tenantId,
      username: normalizedUsername,
      first_name: normalizedUsername,
      last_name: "",
      email: normalizedEmail,
      password_hash: hashedPassword,
      role: "organization_admin",
      status: "ACTIVE",
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Company registration successful.",
      data: {
        user: formatUser(user),
        tenant: formatTenant(createdTenant),
        token,
      },
    });
  } catch (error) {
    if (createdTenant) {
      try {
        await Tenant.deleteOne({
          _id: createdTenant._id,
        });
      } catch (cleanupError) {
        console.error(
          "Tenant cleanup failed:",
          cleanupError.message
        );
      }
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(
        error.keyPattern || {}
      )[0];

      if (duplicateField === "slug") {
        return res.status(409).json({
          success: false,
          message:
            "This company workspace already exists. Please choose another company name.",
        });
      }

      if (duplicateField === "username") {
        return res.status(409).json({
          success: false,
          message:
            "This username is already registered in this company.",
        });
      }

      if (duplicateField === "email") {
        return res.status(409).json({
          success: false,
          message:
            "This email is already registered in this company.",
        });
      }
    }

    next(error);
  }
};

// ============================================
// COMPANY LOGIN - EMAIL AND PASSWORD ONLY
// ============================================

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    // ----------------------------------------
    // VALIDATION
    // ----------------------------------------

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // ----------------------------------------
    // FIND USERS BY EMAIL ACROSS TENANTS
    // ----------------------------------------

    const users = await User.find({
      email: normalizedEmail,
    }).select("+password_hash");

    if (!users.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ----------------------------------------
    // VERIFY PASSWORD AND ACTIVE TENANT
    // ----------------------------------------

    const matchingAccounts = [];

    for (const user of users) {
      if (user.status !== "ACTIVE") {
        continue;
      }

      const validPassword = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!validPassword) {
        continue;
      }

      const tenant = await Tenant.findOne({
        _id: user.tenant_id,
        status: "ACTIVE",
      });

      if (!tenant) {
        continue;
      }

      matchingAccounts.push({
        user,
        tenant,
      });
    }

    // ----------------------------------------
    // INVALID CREDENTIALS
    // ----------------------------------------

    if (matchingAccounts.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ----------------------------------------
    // MULTIPLE MATCHING WORKSPACES
    // ----------------------------------------

    if (matchingAccounts.length > 1) {
      return res.status(409).json({
        success: false,
        message:
          "This email and password match multiple company workspaces. Workspace selection is required.",
      });
    }

    // ----------------------------------------
    // AUTHENTICATED ACCOUNT
    // ----------------------------------------

    const { user, tenant } = matchingAccounts[0];

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: formatUser(user),
        tenant: formatTenant(tenant),
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET CURRENT USER
// ============================================

export const getMe = async (req, res, next) => {
  try {
    const userId = req.user?.userId || req.user?.id;

    const tenantId =
      req.user?.tenantId || req.user?.tenant_id;

    if (!userId || !tenantId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication information.",
      });
    }

    const user = await User.findOne({
      _id: userId,
      tenant_id: String(tenantId),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "This user account is inactive.",
      });
    }

    const tenant = await Tenant.findOne({
      _id: String(tenantId),
      status: "ACTIVE",
    });

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "Company workspace is unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(user),
        tenant: formatTenant(tenant),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// LOGOUT
// ============================================

export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message:
      "Logout successful. Clear the authentication token on the client.",
  });
};
