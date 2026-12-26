
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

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
// NORMALIZE COMPANY NAME
// ============================================

const normalizeCompanyName = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
};

// ============================================
// GENERATE COMPANY SLUG
// ============================================

const generateSlug = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// ============================================
// GENERATE DATABASE NAME
// ============================================

const generateDatabaseName = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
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
// GLOBAL EMAIL DUPLICATE CHECK
// ============================================

const findExistingEmail = async (email) => {
  return User.findOne({
    email: email.trim().toLowerCase(),
  }).lean();
};

// ============================================
// HANDLE DUPLICATE DATABASE ERRORS
// ============================================

const handleDuplicateError = (error, res) => {
  if (error.code !== 11000) {
    return false;
  }

  const duplicateField = Object.keys(
    error.keyPattern || {}
  )[0];

  const messages = {
    email: "This email address is already registered. Please use another email.",
    normalizedName: "This company name is already registered.",
    databaseName: "A database with this name already exists.",
    slug: "This workspace name is already registered.",
    username: "This username is already registered in this workspace.",
  };

  res.status(409).json({
    success: false,
    message:
      messages[duplicateField] ||
      "This information is already registered.",
  });

  return true;
};

// ============================================
// CLEAN UP PARTIALLY CREATED RECORDS
// ============================================

const cleanupRegistration = async (createdUser, createdTenant) => {
  if (createdUser) {
    try {
      await User.deleteOne({ _id: createdUser._id });
    } catch (error) {
      console.error("User cleanup failed:", error.message);
    }
  }

  if (createdTenant) {
    try {
      await Tenant.deleteOne({ _id: createdTenant._id });
    } catch (error) {
      console.error("Tenant cleanup failed:", error.message);
    }
  }
};

// ============================================
// ORGANIZATION REGISTRATION
// POST /api/v1/auth/register
// ============================================

export const register = async (req, res, next) => {
  let createdTenant = null;
  let createdUser = null;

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

    const normalizedCompanyKey =
      normalizeCompanyName(normalizedCompanyName);

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    const normalizedSlug = generateSlug(
      tenantSlug || normalizedCompanyName
    );

    const databaseName =
      generateDatabaseName(normalizedCompanyName);

    const normalizedCompanySize = String(
      companySize || "small"
    )
      .trim()
      .toLowerCase();

    const normalizedMemberCount = Number(memberCount);

    // REQUIRED FIELDS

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

    if (
      normalizedUsername.length < 2 ||
      normalizedUsername.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Username must contain 2 to 50 characters.",
      });
    }

    if (normalizedCompanyName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Company name must contain at least 2 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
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

    if (!normalizedSlug || !databaseName) {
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

    // CHECK DUPLICATE COMPANY

    const existingCompany = await Tenant.findOne({
      normalizedName: normalizedCompanyKey,
    }).lean();

    if (existingCompany) {
      return res.status(409).json({
        success: false,
        message: "This company name is already registered.",
      });
    }

    const existingSlug = await Tenant.findOne({
      slug: normalizedSlug,
    }).lean();

    if (existingSlug) {
      return res.status(409).json({
        success: false,
        message: "This company workspace name is already registered.",
      });
    }

    const existingDatabase = await Tenant.findOne({
      databaseName,
    }).lean();

    if (existingDatabase) {
      return res.status(409).json({
        success: false,
        message: "A company database with this name already exists.",
      });
    }

    // GLOBAL EMAIL CHECK
    // This checks both individual and organization users.

    const existingEmail = await findExistingEmail(
      normalizedEmail
    );

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message:
          "This email address is already registered. Please use another email address.",
      });
    }

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    // CREATE ORGANIZATION TENANT

    createdTenant = await Tenant.create({
      name: normalizedCompanyName,
      normalizedName: normalizedCompanyKey,
      slug: normalizedSlug,
      databaseName,
      company_size: normalizedCompanySize,
      member_count: normalizedMemberCount,
      status: "ACTIVE",
    });

    const tenantId = createdTenant._id.toString();

    // CREATE ORGANIZATION ADMIN

    createdUser = await User.create({
      tenant_id: tenantId,
      username: normalizedUsername,
      first_name: normalizedUsername,
      last_name: "",
      email: normalizedEmail,
      password_hash: hashedPassword,
      role: "organization_admin",
      status: "ACTIVE",
    });

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: "Organization registration successful.",
      data: {
        user: formatUser(createdUser),
        tenant: formatTenant(createdTenant),
        token,
      },
    });
  } catch (error) {
    await cleanupRegistration(createdUser, createdTenant);

    if (handleDuplicateError(error, res)) {
      return;
    }

    return next(error);
  }
};

// ============================================
// INDIVIDUAL REGISTRATION
// POST /api/v1/auth/register/individual
// ============================================

export const registerIndividual = async (req, res, next) => {
  let createdTenant = null;
  let createdUser = null;

  try {
    const {
      name,
      username,
      email,
      password,
    } = req.body;

    const normalizedName = String(name || "")
      .trim()
      .replace(/\s+/g, " ");

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required.",
      });
    }

    if (normalizedName.length < 2 || normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 100 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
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

    // GLOBAL EMAIL CHECK
    // Organization emails are checked here too.

    const existingEmail = await findExistingEmail(
      normalizedEmail
    );

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message:
          "This email address is already registered. Please sign in or use another email.",
      });
    }

    // SPLIT FULL NAME

    const nameParts = normalizedName.split(" ");
    const firstName = nameParts.shift();
    const lastName = nameParts.join(" ");

    const emailUsername = normalizedEmail.split("@")[0];

    const normalizedUsername = String(
      username || emailUsername || firstName
    )
      .trim()
      .slice(0, 50);

    // CREATE A UNIQUE PERSONAL WORKSPACE
    // Every user still receives a valid tenant_id.

    const workspaceSuffix = randomUUID()
      .replace(/-/g, "")
      .slice(0, 16);

    const personalWorkspaceName = "Personal Workspace";

    createdTenant = await Tenant.create({
      name: personalWorkspaceName,
      normalizedName: `personal workspace ${workspaceSuffix}`,
      slug: `personal-${workspaceSuffix}`,
      databaseName: `personal_${workspaceSuffix}`,
      company_size: "startup",
      member_count: 1,
      status: "ACTIVE",
    });

    const tenantId = createdTenant._id.toString();

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    // CREATE INDIVIDUAL USER
    // Role is assigned by the server, not by the frontend.

    createdUser = await User.create({
      tenant_id: tenantId,
      username: normalizedUsername,
      first_name: firstName,
      last_name: lastName,
      email: normalizedEmail,
      password_hash: hashedPassword,
      role: "employee",
      status: "ACTIVE",
    });

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: "Individual account created successfully.",
      data: {
        user: formatUser(createdUser),
        tenant: formatTenant(createdTenant),
        token,
      },
    });
  } catch (error) {
    await cleanupRegistration(createdUser, createdTenant);

    if (handleDuplicateError(error, res)) {
      return;
    }

    return next(error);
  }
};

// ============================================
// LOGIN
// POST /api/v1/auth/login
// ============================================

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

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

    // Email is globally unique across the platform.

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password_hash");

    if (!user || user.status !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Both organization and individual accounts have tenants.

    const tenant = await Tenant.findOne({
      _id: user.tenant_id,
      status: "ACTIVE",
    });

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "Your workspace is unavailable.",
      });
    }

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
    return next(error);
  }
};

// ============================================
// GET CURRENT USER
// GET /api/v1/auth/me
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
        message: "Your workspace is unavailable.",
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
    return next(error);
  }
};

// ============================================
// LOGOUT
// POST /api/v1/auth/logout
// ============================================

export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message:
      "Logout successful. Clear the authentication token on the client.",
  });
};
