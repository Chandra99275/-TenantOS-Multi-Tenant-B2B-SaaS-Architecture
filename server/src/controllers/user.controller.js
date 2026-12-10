
import { query } from "../config/db.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

// GET ALL USERS IN CURRENT TENANT
export const getUsers = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT id, tenant_id, first_name, last_name,
              email, status, created_at
       FROM users
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset]
    );

    const count = await query(
      "SELECT COUNT(*) FROM users WHERE tenant_id = $1",
      [tenantId]
    );

    return res.status(200).json({
      success: true,
      data: {
        users: result.rows,
        pagination: {
          total: Number(count.rows[0].count),
          page,
          limit,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET USER BY ID
export const getUserById = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const result = await query(
      `SELECT id, tenant_id, first_name, last_name,
              email, status, created_at
       FROM users
       WHERE id = $1 AND tenant_id = $2`,
      [req.params.id, tenantId]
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

// CREATE USER
export const createUser = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await query(
      "SELECT id FROM users WHERE email = $1 AND tenant_id = $2",
      [normalizedEmail, tenantId]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: "User already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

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
        passwordHash,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: { user: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER
export const updateUser = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;
    const { firstName, lastName, status } = req.body;

    const allowedStatuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user status.",
      });
    }

    const result = await query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           status = COALESCE($3, status),
           updated_at = NOW()
       WHERE id = $4 AND tenant_id = $5
       RETURNING id, tenant_id, first_name, last_name, email, status`,
      [
        firstName?.trim() || null,
        lastName?.trim() || null,
        status || null,
        req.params.id,
        tenantId,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: { user: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// DEACTIVATE USER
export const deleteUser = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const result = await query(
      `UPDATE users
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING id, email, status`,
      [req.params.id, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deactivated successfully.",
      data: { user: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};
