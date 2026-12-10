
import { query } from "../config/db.js";

export const resolveTenant = async (req, res, next) => {
  try {
    if (!req.user?.tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated tenant information is missing.",
      });
    }

    const result = await query(
      `SELECT id, name, slug, status
       FROM tenants
       WHERE id = $1
       LIMIT 1`,
      [req.user.tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    const tenant = result.rows[0];

    if (tenant.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "This tenant account is inactive or suspended.",
      });
    }

    req.tenant = {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Verify that a requested tenant matches the authenticated tenant
export const verifyTenantAccess = (req, res, next) => {
  const requestedTenantId =
    req.params.tenantId ||
    req.body.tenantId ||
    req.query.tenantId;

  if (!requestedTenantId) {
    return next();
  }

  if (
    String(requestedTenantId) !==
    String(req.user?.tenantId)
  ) {
    return res.status(403).json({
      success: false,
      message: "Cross-tenant access is forbidden.",
    });
  }

  next();
};

// Attach authenticated tenant context to request
export const attachTenantContext = (req, res, next) => {
  if (!req.tenant?.id) {
    return res.status(403).json({
      success: false,
      message: "Tenant context has not been initialized.",
    });
  }

  req.tenantId = req.tenant.id;
  next();
};

export default resolveTenant;
