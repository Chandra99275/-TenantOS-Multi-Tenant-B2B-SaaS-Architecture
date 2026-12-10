
import { query } from "../config/db.js";

const execute = (db, sql, params = []) => {
  return db.query(sql, params);
};

const Organization = {
  // Create organization
  async create(organizationData, db = { query }) {
    const {
      tenantId,
      name,
      industry = null,
      companySize = null,
      website = null,
      contactEmail,
      phone = null,
      address = null,
      status = "ACTIVE",
    } = organizationData;

    const result = await execute(
      db,
      `INSERT INTO organizations (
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
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        tenantId,
        name.trim(),
        industry,
        companySize,
        website,
        contactEmail.trim().toLowerCase(),
        phone,
        address,
        status,
      ]
    );

    return result.rows[0];
  },

  // Find organization by ID
  async findById(id, tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT *
       FROM organizations
       WHERE id = $1 AND tenant_id = $2
       LIMIT 1`,
      [id, tenantId]
    );

    return result.rows[0] || null;
  },

  // List organizations
  async findAll(tenantId, { page = 1, limit = 10 } = {}, db = { query }) {
    const offset = (page - 1) * limit;

    const result = await execute(
      db,
      `SELECT *
       FROM organizations
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset]
    );

    return result.rows;
  },

  // Count organizations
  async count(tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT COUNT(*)
       FROM organizations
       WHERE tenant_id = $1`,
      [tenantId]
    );

    return Number(result.rows[0].count);
  },

  // Update organization
  async update(id, tenantId, data, db = { query }) {
    const {
      name,
      industry,
      companySize,
      website,
      contactEmail,
      phone,
      address,
      status,
    } = data;

    const result = await execute(
      db,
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
        phone,
        address,
        status || null,
        id,
        tenantId,
      ]
    );

    return result.rows[0] || null;
  },

  // Deactivate organization
  async deactivate(id, tenantId, db = { query }) {
    const result = await execute(
      db,
      `UPDATE organizations
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING id, tenant_id, name, status`,
      [id, tenantId]
    );

    return result.rows[0] || null;
  },
};

export default Organization;
