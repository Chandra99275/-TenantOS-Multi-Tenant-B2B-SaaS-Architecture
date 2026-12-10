
import { query } from "../config/db.js";

// CREATE TENANT
export const createTenant = async (req, res, next) => {
  try {
    const { name, slug, domain } = req.body;

    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Tenant name and slug are required.",
      });
    }

    const normalizedSlug = slug.trim().toLowerCase();

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant slug.",
      });
    }

    const existing = await query(
      "SELECT id FROM tenants WHERE slug = $1",
      [normalizedSlug]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Tenant slug already exists.",
      });
    }

    const result = await query(
      `INSERT INTO tenants (name, slug, domain, status)
       VALUES ($1, $2, $3, 'ACTIVE')
       RETURNING id, name, slug, domain, status, created_at`,
      [name.trim(), normalizedSlug, domain?.trim() || null]
    );

    return res.status(201).json({
      success: true,
      message: "Tenant created successfully.",
      data: { tenant: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL TENANTS
export const getTenants = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT id, name, slug, domain, status, created_at
       FROM tenants
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await query(
      "SELECT COUNT(*) FROM tenants"
    );

    return res.status(200).json({
      success: true,
      data: {
        tenants: result.rows,
        pagination: {
          total: Number(countResult.rows[0].count),
          page,
          limit,
          totalPages: Math.ceil(Number(countResult.rows[0].count) / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET TENANT BY ID
export const getTenantById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT id, name, slug, domain, status, created_at
       FROM tenants
       WHERE id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { tenant: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE TENANT
export const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, domain, status } = req.body;

    const allowedStatuses = ["ACTIVE", "SUSPENDED", "INACTIVE"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant status.",
      });
    }

    const result = await query(
      `UPDATE tenants
       SET name = COALESCE($1, name),
           domain = COALESCE($2, domain),
           status = COALESCE($3, status),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, slug, domain, status, updated_at`,
      [name?.trim() || null, domain?.trim() || null, status || null, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tenant updated successfully.",
      data: { tenant: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TENANT
export const deleteTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await query(
      `UPDATE tenants
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, slug, status`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tenant deactivated successfully.",
      data: { tenant: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};
