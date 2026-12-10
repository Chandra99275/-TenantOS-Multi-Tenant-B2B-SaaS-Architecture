
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import env from "../config/env.js";

const SALT_ROUNDS = 12;

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      tenantId: user.tenant_id,
      email: user.email,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

// REGISTER USER
export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, tenantId } = req.body;

    if (!firstName || !lastName || !email || !password || !tenantId) {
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

    const existingUser = await query(
      "SELECT id FROM users WHERE email = $1 AND tenant_id = $2",
      [normalizedEmail, tenantId]
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: "User already exists in this organization.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await query(
      `INSERT INTO users
       (tenant_id, first_name, last_name, email, password_hash, status)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
       RETURNING id, tenant_id, first_name, last_name, email, status, created_at`,
      [
        tenantId,
        firstName.trim(),
        lastName.trim(),
        normalizedEmail,
        hashedPassword,
      ]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN USER
export const login = async (req, res, next) => {
  try {
    const { email, password, tenantId } = req.body;

    if (!email || !password || !tenantId) {
      return res.status(400).json({
        success: false,
        message: "Email, password and tenant ID are required.",
      });
    }

    const result = await query(
      `SELECT id, tenant_id, first_name, last_name,
              email, password_hash, status
       FROM users
       WHERE email = $1 AND tenant_id = $2
       LIMIT 1`,
      [email.trim().toLowerCase(), tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = result.rows[0];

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

    delete user.password_hash;

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT USER
export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;

    const result = await query(
      `SELECT id, tenant_id, first_name, last_name,
              email, status, created_at
       FROM users
       WHERE id = $1 AND tenant_id = $2`,
      [userId, req.user.tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { user: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT USER
export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout successful. Clear the authentication token on the client.",
  });
};
