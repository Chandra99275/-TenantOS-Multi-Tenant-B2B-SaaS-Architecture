import TenantModel from "../models/tenant.model.js";

import { ApiError } from "../middleware/error.middleware.js";

class TenantService {
  // Create tenant
  async createTenant(tenantData) {
    const { name, slug, domain } = tenantData;

    if (!name || !slug) {
      throw new ApiError(400, "Tenant name and slug are required");
    }

    const existingTenant = await TenantModel.findBySlug(slug);

    if (existingTenant) {
      throw new ApiError(409, "Tenant slug already exists");
    }

    if (domain) {
      const existingDomain = await TenantModel.findByDomain(domain);

      if (existingDomain) {
        throw new ApiError(409, "Tenant domain already exists");
      }
    }

    const tenant = await TenantModel.create({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      domain: domain?.trim().toLowerCase() || null,
      status: "ACTIVE",
    });

    return tenant;
  }

  // Get all tenants
  async getAllTenants(options = {}) {
    const page = Math.max(Number(options.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(options.limit) || 10, 1),
      100
    );

    const offset = (page - 1) * limit;

    const [tenants, total] = await Promise.all([
      TenantModel.findAll({ limit, offset }),
      TenantModel.count(),
    ]);

    return {
      tenants,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get tenant by ID
  async getTenantById(tenantId) {
    const tenant = await TenantModel.findById(tenantId);

    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }

    return tenant;
  }

  // Update tenant
  async updateTenant(tenantId, updateData) {
    const tenant = await TenantModel.findById(tenantId);

    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }

    if (updateData.slug && updateData.slug !== tenant.slug) {
      const existingTenant = await TenantModel.findBySlug(
        updateData.slug
      );

      if (existingTenant) {
        throw new ApiError(409, "Tenant slug already exists");
      }
    }

    if (updateData.domain && updateData.domain !== tenant.domain) {
      const existingDomain = await TenantModel.findByDomain(
        updateData.domain
      );

      if (existingDomain) {
        throw new ApiError(409, "Tenant domain already exists");
      }
    }

    return TenantModel.update(tenantId, {
      ...updateData,
      slug: updateData.slug?.trim().toLowerCase(),
      domain: updateData.domain?.trim().toLowerCase(),
    });
  }

  // Suspend tenant
  async suspendTenant(tenantId) {
    const tenant = await TenantModel.findById(tenantId);

    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }

    return TenantModel.suspend(tenantId);
  }

  // Deactivate tenant
  async deactivateTenant(tenantId) {
    const tenant = await TenantModel.findById(tenantId);

    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }

    if (tenant.status === "INACTIVE") {
      throw new ApiError(400, "Tenant is already deactivated");
    }

    return TenantModel.deactivate(tenantId);
  }
}

export default new TenantService();