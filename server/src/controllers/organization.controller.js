
import { query } from "../config/db.js";

// CREATE ORGANIZATION
export const createOrganization = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const {
      name,
      industry,
      companySize,
      website,
      contactEmail,
      phone,
      address,
    } = req.body;

    if (!name || !contactEmail) {
      return res.status(400).json({
        success: false,
        message: "Organization name and contact email are required.",
      });
    }

    const result = await query(
      `INSERT INTO organizations
       (
         tenant_id,
         name,
         industry,
         company_size,
         website,
         contact_email,
         phone,
         address,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE')
       RETURNING *`,
      [
        tenantId,
        name.trim(),
        industry || null,
        companySize || null,
        website || null,
        contactEmail.trim().toLowerCase(),
        phone || null,
        address || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Organization created successfully.",
      data: { organization: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// GET ORGANIZATIONS
export const getOrganizations = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT *
       FROM organizations
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset]
    );

    const count = await query(
      "SELECT COUNT(*) FROM organizations WHERE tenant_id = $1",
      [tenantId]
    );

    return res.status(200).json({
      success: true,
      data: {
        organizations: result.rows,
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

// GET ORGANIZATION BY ID
export const getOrganizationById = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const result = await query(
      `SELECT *
       FROM organizations
       WHERE id = $1 AND tenant_id = $2`,
      [req.params.id, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { organization: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE ORGANIZATION
export const updateOrganization = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const {
      name,
      industry,
      companySize,
      website,
      contactEmail,
      phone,
      address,
      status,
    } = req.body;

    const allowedStatuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization status.",
      });
    }

    const result = await query(
      `UPDATE organizations
       SET name = COALESCE($1, name),
           industry = COALESCE($2, industry),
           company_size = COALESCE($3, company_size),
           website = COALESCE($4, website),
           contact_email = COALESCE($5, contact_email),
           phone = COALESCE($6, phone),
           address = COALESCE($7, address),
           status = COALESCE($8, status),
           updated_at = NOW()
       WHERE id = $9 AND tenant_id = $10
       RETURNING *`,
      [
        name?.trim() || null,
        industry ?? null,
        companySize ?? null,
        website ?? null,
        contactEmail?.trim().toLowerCase() || null,
        phone ?? null,
        address ?? null,
        status || null,
        req.params.id,
        tenantId,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully.",
      data: { organization: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// DEACTIVATE ORGANIZATION
export const deleteOrganization = async (req, res, next) => {
  try {
    const tenantId = req.tenant?.id || req.user.tenantId;

    const result = await query(
      `UPDATE organizations
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING id, name, status`,
      [req.params.id, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization deactivated successfully.",
      data: { organization: result.rows[0] },
    });
  } catch (error) {
    next(error);
  }
};
