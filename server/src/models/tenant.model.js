
import { query } from "../config/db.js";

const execute = (db, sql, params = []) => {
  return db.query(sql, params);
};

const Tenant = {
  // Create tenant
  async create(tenantData, db = { query }) {
    const {
      name,
      slug,
      domain = null,
      status = "ACTIVE",
    } = tenantData;

    const result = await execute(
      db,
      `INSERT INTO tenants (
        name,
        slug,
        domain,
        status
      )
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, slug, domain, status, created_at`,
      [name.trim(), slug.trim().toLowerCase(), domain, status]
    );

    return result.rows[0];
  },

  // Find tenant by ID
  async findById(id, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, slug, domain, status,
              created_at, updated_at
       FROM tenants
       WHERE id = $1
       LIMIT 1`,
      [id]
    );

    return result.rows[0] || null;
  },

  // Find tenant by slug
  async findBySlug(slug, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, slug, domain, status
       FROM tenants
       WHERE slug = $1
       LIMIT 1`,
      [slug.trim().toLowerCase()]
    );

    return result.rows[0] || null;
  },

  // Find tenant by domain
  async findByDomain(domain, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, slug, domain, status
       FROM tenants
       WHERE domain = $1
       LIMIT 1`,
      [domain.trim().toLowerCase()]
    );

    return result.rows[0] || null;
  },

  // List tenants (platform administration only)
  async findAll({ page = 1, limit = 10 } = {}, db = { query }) {
    const offset = (page - 1) * limit;

    const result = await execute(
      db,
      `SELECT id, name, slug, domain, status, created_at
       FROM tenants
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return result.rows;
  },

  // Count tenants
  async count(db = { query }) {
    const result = await execute(
      db,
      "SELECT COUNT(*) FROM tenants"
    );

    return Number(result.rows[0].count);
  },

  // Update tenant
  async update(id, data, db = { query }) {
    const { name, domain, status } = data;

    const result = await execute(
      db,
      `UPDATE tenants
       SET name = COALESCE($1, name),
           domain = COALESCE($2, domain),
           status = COALESCE($3, status),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, slug, domain, status, updated_at`,
      [
        name?.trim() || null,
        domain?.trim() || null,
        status || null,
        id,
      ]
    );

    return result.rows[0] || null;
  },

  // Suspend tenant
  async suspend(id, db = { query }) {
    const result = await execute(
      db,
      `UPDATE tenants
       SET status = 'SUSPENDED', updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, slug, status`,
      [id]
    );

    return result.rows[0] || null;
  },

  // Deactivate tenant
  async deactivate(id, db = { query }) {
    const result = await execute(
      db,
      `UPDATE tenants
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, slug, status`,
      [id]
    );

    return result.rows[0] || null;
  },
};

export default Tenant;
