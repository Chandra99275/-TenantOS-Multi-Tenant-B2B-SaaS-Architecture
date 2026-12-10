
import { query } from "../config/db.js";

const execute = (db, sql, params = []) => {
  return db.query(sql, params);
};

const User = {
  // Create user
  async create(userData, db = { query }) {
    const {
      tenantId,
      firstName,
      lastName,
      email,
      passwordHash,
      status = "ACTIVE",
    } = userData;

    const result = await execute(
      db,
      `INSERT INTO users (
        tenant_id,
        first_name,
        last_name,
        email,
        password_hash,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, tenant_id, first_name, last_name,
                email, status, created_at`,
      [
        tenantId,
        firstName.trim(),
        lastName.trim(),
        email.trim().toLowerCase(),
        passwordHash,
        status,
      ]
    );

    return result.rows[0];
  },

  // Find user by ID within tenant
  async findById(id, tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, tenant_id, first_name, last_name,
              email, status, created_at, updated_at
       FROM users
       WHERE id = $1 AND tenant_id = $2
       LIMIT 1`,
      [id, tenantId]
    );

    return result.rows[0] || null;
  },

  // Find user for authentication
  async findByEmail(email, tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, tenant_id, first_name, last_name,
              email, password_hash, status
       FROM users
       WHERE email = $1 AND tenant_id = $2
       LIMIT 1`,
      [email.trim().toLowerCase(), tenantId]
    );

    return result.rows[0] || null;
  },

  // Check whether email exists in tenant
  async emailExists(email, tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT EXISTS (
        SELECT 1 FROM users
        WHERE email = $1 AND tenant_id = $2
      ) AS exists`,
      [email.trim().toLowerCase(), tenantId]
    );

    return result.rows[0].exists;
  },

  // List users
  async findAll(tenantId, { page = 1, limit = 10 } = {}, db = { query }) {
    const offset = (page - 1) * limit;

    const result = await execute(
      db,
      `SELECT id, tenant_id, first_name, last_name,
              email, status, created_at
       FROM users
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset]
    );

    return result.rows;
  },

  // Count users
  async count(tenantId, db = { query }) {
    const result = await execute(
      db,
      "SELECT COUNT(*) FROM users WHERE tenant_id = $1",
      [tenantId]
    );

    return Number(result.rows[0].count);
  },

  // Update user
  async update(id, tenantId, data, db = { query }) {
    const {
      firstName,
      lastName,
      email,
      status,
    } = data;

    const result = await execute(
      db,
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           status = COALESCE($4, status),
           updated_at = NOW()
       WHERE id = $5 AND tenant_id = $6
       RETURNING id, tenant_id, first_name, last_name,
                 email, status, updated_at`,
      [
        firstName?.trim() || null,
        lastName?.trim() || null,
        email?.trim().toLowerCase() || null,
        status || null,
        id,
        tenantId,
      ]
    );

    return result.rows[0] || null;
  },

  // Update password
  async updatePassword(id, tenantId, passwordHash, db = { query }) {
    const result = await execute(
      db,
      `UPDATE users
       SET password_hash = $1, updated_at = NOW()
       WHERE id = $2 AND tenant_id = $3
       RETURNING id`,
      [passwordHash, id, tenantId]
    );

    return result.rowCount > 0;
  },

  // Soft delete / deactivate
  async deactivate(id, tenantId, db = { query }) {
    const result = await execute(
      db,
      `UPDATE users
       SET status = 'INACTIVE', updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING id, email, status`,
      [id, tenantId]
    );

    return result.rows[0] || null;
  },
};

export default User;
