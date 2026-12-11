
import mongoose from "mongoose";
import Tenant from "../models/tenant.model.js";

// ============================================
// FORMAT TENANT RESPONSE
// ============================================
const formatTenant = (tenant) => ({
  id: tenant._id.toString(),
  name: tenant.name,
  slug: tenant.slug,
  domain: tenant.domain || null,
  status: tenant.status,
  created_at: tenant.created_at,
  updated_at: tenant.updated_at,
});

// ============================================
// CREATE TENANT
// ============================================
export const createTenant = async (req, res, next) => {
  try {
    const { name, slug, domain } = req.body;

    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Tenant name and slug are required.",
      });
    }

    if (
      typeof name !== "string" ||
      typeof slug !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Tenant name and slug must be strings.",
      });
    }

    const normalizedName = name.trim();
    const normalizedSlug = slug.trim().toLowerCase();

    if (!normalizedName || !normalizedSlug) {
      return res.status(400).json({
        success: false,
        message: "Tenant name and slug cannot be empty.",
      });
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant slug.",
      });
    }

    const existing = await Tenant.findOne({
      slug: normalizedSlug,
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Tenant slug already exists.",
      });
    }

    const tenant = await Tenant.create({
      name: normalizedName,
      slug: normalizedSlug,
      domain:
        typeof domain === "string" && domain.trim()
          ? domain.trim()
          : null,
      status: "ACTIVE",
    });

    return res.status(201).json({
      success: true,
      message: "Tenant created successfully.",
      data: {
        tenant: formatTenant(tenant),
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Tenant slug already exists.",
      });
    }

    next(error);
  }
};

// ============================================
// GET ALL TENANTS
// ============================================
export const getTenants = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(req.query.limit, 10) || 10
      )
    );

    const skip = (page - 1) * limit;

    const [tenants, total] = await Promise.all([
      Tenant.find({})
        .select("name slug domain status created_at updated_at")
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Tenant.countDocuments({}),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        tenants: tenants.map(formatTenant),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET TENANT BY ID
// ============================================
export const getTenantById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID.",
      });
    }

    const tenant = await Tenant.findById(id)
      .select("name slug domain status created_at updated_at")
      .lean();

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        tenant: formatTenant(tenant),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// UPDATE TENANT
// ============================================
export const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, domain, status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID.",
      });
    }

    const allowedStatuses = [
      "ACTIVE",
      "SUSPENDED",
      "INACTIVE",
    ];

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant status.",
      });
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Tenant name cannot be empty.",
      });
    }

    if (
      domain !== undefined &&
      domain !== null &&
      typeof domain !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Tenant domain must be a string.",
      });
    }

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (domain !== undefined) {
      updateData.domain = domain?.trim() || null;
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    const tenant = await Tenant.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("name slug domain status created_at updated_at")
      .lean();

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tenant updated successfully.",
      data: {
        tenant: formatTenant(tenant),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// DEACTIVATE TENANT
// ============================================
export const deactivateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID.",
      });
    }

    const tenant = await Tenant.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "INACTIVE",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("name slug status")
      .lean();

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tenant deactivated successfully.",
      data: {
        tenant: {
          id: tenant._id.toString(),
          name: tenant.name,
          slug: tenant.slug,
          status: tenant.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// BACKWARD COMPATIBILITY
// ============================================
export const deleteTenant = deactivateTenant;
