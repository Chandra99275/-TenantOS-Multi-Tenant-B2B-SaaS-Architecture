
import mongoose from "../config/db.js";
import Tenant from "../models/tenant.model.js";

// ============================================
// RESOLVE TENANT FROM AUTHENTICATED USER
// ============================================
export const resolveTenant = async (req, res, next) => {
  try {
    const tenantId = req.user?.tenantId || req.user?.tenant_id;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated tenant information is missing.",
      });
    }

    // Validate MongoDB ObjectId before querying.
    if (!mongoose.isValidObjectId(tenantId)) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    const tenant = await Tenant.findById(tenantId)
      .select("name slug status")
      .lean();

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    if (tenant.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "This tenant account is inactive or suspended.",
      });
    }

    // Attach tenant context to the request.
    req.tenant = {
      id: String(tenant._id),
      name: tenant.name,
      slug: tenant.slug,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

// ============================================
// VERIFY REQUESTED TENANT ACCESS
// ============================================
export const verifyTenantAccess = (req, res, next) => {
  const requestedTenantId =
    req.params.tenantId ||
    req.body?.tenantId ||
    req.query?.tenantId;

  if (!requestedTenantId) {
    return next();
  }

  const authenticatedTenantId =
    req.user?.tenantId || req.user?.tenant_id;

  if (
    !authenticatedTenantId ||
    String(requestedTenantId) !== String(authenticatedTenantId)
  ) {
    return res.status(403).json({
      success: false,
      message: "Cross-tenant access is forbidden.",
    });
  }

  return next();
};

// ============================================
// ATTACH TENANT CONTEXT TO REQUEST
// ============================================
export const attachTenantContext = (req, res, next) => {
  if (!req.tenant?.id) {
    return res.status(403).json({
      success: false,
      message: "Tenant context has not been initialized.",
    });
  }

  req.tenantId = req.tenant.id;

  return next();
};

// ============================================
// DEFAULT EXPORT
// ============================================
export default resolveTenant;
