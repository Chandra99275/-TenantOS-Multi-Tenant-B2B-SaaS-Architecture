
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import env from "../config/env.js";

const SALT_ROUNDS = 12;

// ============================================
// GENERATE JWT TOKEN
// ============================================
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id.toString(),
      tenantId: user.tenant_id,
      email: user.email,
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
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    status: user.status,
    created_at: user.created_at,
  };
};

// ============================================
// REGISTER USER
// ============================================
export const register = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      tenantId,
    } = req.body;

    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !password ||
      !tenantId
    ) {
      return res.status(400).json({
        success: false,
        message: "All registration fields are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedTenantId = String(tenantId).trim();

    // Check whether the user already exists in this tenant.
    const existingUser = await User.findOne({
      email: normalizedEmail,
      tenant_id: normalizedTenantId,
    }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists in this organization.",
      });
    }

    // Hash password.
    const hashedPassword = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    // Create user in MongoDB.
    const user = await User.create({
      tenant_id: normalizedTenantId,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: normalizedEmail,
      password_hash: hashedPassword,
      status: "ACTIVE",
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: {
        user: formatUser(user),
        token,
      },
    });
  } catch (error) {
    // Handle duplicate email + tenant combination.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "User already exists in this organization.",
      });
    }

    next(error);
  }
};

// ============================================
// LOGIN USER
// ============================================
export const login = async (req, res, next) => {
  try {
    const { email, password, tenantId } = req.body;

    if (!email?.trim() || !password || !tenantId) {
      return res.status(400).json({
        success: false,
        message: "Email, password and tenant ID are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedTenantId = String(tenantId).trim();

    // Find user in the specified tenant.
    // Explicitly select password_hash for password comparison.
    const user = await User.findOne({
      email: normalizedEmail,
      tenant_id: normalizedTenantId,
    }).select("+password_hash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Verify password.
    const validPassword = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!validPassword || user.status !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: formatUser(user),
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
    const tenantId = req.user?.tenantId || req.user?.tenant_id;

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

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// LOGOUT USER
// ============================================
export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout successful. Clear the authentication token on the client.",
  });
};
