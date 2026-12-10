
import { query } from "../config/db.js";

const execute = (db, sql, params = []) => {
  return db.query(sql, params);
};

const Role = {
  // Create role
  async create({ name, description = null }, db = { query }) {
    const result = await execute(
      db,
      `INSERT INTO roles (name, description)
       VALUES ($1, $2)
       RETURNING id, name, description, created_at`,
      [name.trim().toLowerCase(), description]
    );

    return result.rows[0];
  },

  // Find role by ID
  async findById(id, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, description
       FROM roles
       WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  },

  // Find role by name
  async findByName(name, db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, description
       FROM roles
       WHERE name = $1`,
      [name.trim().toLowerCase()]
    );

    return result.rows[0] || null;
  },

  // List all roles
  async findAll(db = { query }) {
    const result = await execute(
      db,
      `SELECT id, name, description, created_at
       FROM roles
       ORDER BY name ASC`
    );

    return result.rows;
  },

  // Assign role to user within tenant
  async assignToUser(userId, roleId, tenantId, db = { query }) {
    const result = await execute(
      db,
      `INSERT INTO user_roles (
        user_id,
        role_id,
        tenant_id
      )
      SELECT u.id, r.id, u.tenant_id
      FROM users u
      CROSS JOIN roles r
      WHERE u.id = $1
        AND r.id = $2
        AND u.tenant_id = $3
      ON CONFLICT (user_id, role_id)
      DO NOTHING
      RETURNING user_id, role_id, tenant_id`,
      [userId, roleId, tenantId]
    );

    return result.rows[0] || null;
  },

  // Get user roles
  async getUserRoles(userId, tenantId, db = { query }) {
    const result = await execute(
      db,
      `SELECT r.id, r.name, r.description
       FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = $1
         AND ur.tenant_id = $2
       ORDER BY r.name`,
      [userId, tenantId]
    );

    return result.rows;
  },

  // Remove role from user
  async removeFromUser(userId, roleId, tenantId, db = { query }) {
    const result = await execute(
      db,
      `DELETE FROM user_roles
       WHERE user_id = $1
         AND role_id = $2
         AND tenant_id = $3
       RETURNING user_id, role_id`,
      [userId, roleId, tenantId]
    );

    return result.rowCount > 0;
  },

  // Assign permission to role
  async assignPermission(roleId, permissionId, db = { query }) {
    const result = await execute(
      db,
      `INSERT INTO role_permissions (role_id, permission_id)
       VALUES ($1, $2)
       ON CONFLICT (role_id, permission_id)
       DO NOTHING
       RETURNING role_id, permission_id`,
      [roleId, permissionId]
    );

    return result.rows[0] || null;
  },

  // Get permissions for role
  async getRolePermissions(roleId, db = { query }) {
    const result = await execute(
      db,
      `SELECT p.id, p.name, p.description
       FROM role_permissions rp
       INNER JOIN permissions p ON p.id = rp.permission_id
       WHERE rp.role_id = $1
       ORDER BY p.name`,
      [roleId]
    );

    return result.rows;
  },
};

export default Role;
