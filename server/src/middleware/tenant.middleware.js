
import Tenant from "../models/tenant.model.js";

// ============================================
// RESOLVE AUTHENTICATED TENANT
// ============================================

export const resolveTenant = async (req, res, next) => {
  try {
    const tenantId =
      req.user?.tenantId || req.user?.tenant_id;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated tenant information is missing.",
      });
    }

    const normalizedTenantId = String(tenantId).trim();

    // Strict MongoDB ObjectId validation (24 hexadecimal characters).
    // This avoids depending on mongoose.isValidObjectId().
    if (!/^[a-fA-F0-9]{24}$/.test(normalizedTenantId)) {
      return res.status(404).json({
        success: false,
        message: "Invalid tenant ID.",
      });
    }

    const tenant = await Tenant.findById(normalizedTenantId)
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

    req.tenant = {
      id: String(tenant._id),
      name: tenant.name,
      slug: tenant.slug,
    };

    req.tenantId = String(tenant._id);

    return next();
  } catch (error) {
    return next(error);
  }
};

// ============================================
// VERIFY TENANT ACCESS
// ============================================

export const verifyTenantAccess = (req, res, next) => {
  const requestedTenantId =
    req.params?.tenantId ||
    req.body?.tenantId ||
    req.body?.tenant_id ||
    req.query?.tenantId ||
    req.query?.tenant_id;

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
// ATTACH TENANT CONTEXT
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

export default resolveTenant;
