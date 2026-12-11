
import mongoose from "mongoose";
import Organization from "../models/organization.model.js";

// Get authenticated tenant ID.
const getTenantId = (req) => {
  return (
    req.tenantId ||
    req.tenant?.id ||
    req.user?.tenantId ||
    req.user?.tenant_id ||
    null
  );
};

// Format organization response.
const formatOrganization = (organization) => {
  if (!organization) return null;

  const data =
    typeof organization.toObject === "function"
      ? organization.toObject()
      : organization;

  return {
    id: String(data._id),
    tenant_id: data.tenant_id,
    name: data.name,
    industry: data.industry,
    company_size: data.company_size,
    website: data.website,
    contact_email: data.contact_email,
    phone: data.phone,
    address: data.address,
    status: data.status,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
};

// CREATE ORGANIZATION
export const createOrganization = async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant authentication required",
      });
    }

    const {
      name,
      industry,
      company_size,
      website,
      contact_email,
      phone,
      address,
    } = req.body;

    if (!name || !contact_email) {
      return res.status(400).json({
        success: false,
        message: "Organization name and contact email are required",
      });
    }

    const organization = await Organization.create({
      tenant_id: String(tenantId),
      name: name.trim(),
      industry: industry || null,
      company_size: company_size || null,
      website: website || null,
      contact_email: contact_email.trim().toLowerCase(),
      phone: phone || null,
      address: address || null,
      status: "ACTIVE",
    });

    return res.status(201).json({
      success: true,
      message: "Organization created successfully",
      data: formatOrganization(organization),
    });
  } catch (error) {
    console.error("Create organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create organization",
      error: error.message,
    });
  }
};

// GET ALL ORGANIZATIONS
export const getOrganizations = async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant authentication required",
      });
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    const skip = (page - 1) * limit;

    const filter = {
      tenant_id: String(tenantId),
    };

    if (req.query.status) {
      filter.status = req.query.status.toUpperCase();
    }

    const [organizations, total] = await Promise.all([
      Organization.find(filter)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Organization.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: organizations.map(formatOrganization),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get organizations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organizations",
      error: error.message,
    });
  }
};

// GET ORGANIZATION BY ID
export const getOrganizationById = async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const { id } = req.params;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const organization = await Organization.findOne({
      _id: id,
      tenant_id: String(tenantId),
    }).lean();

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatOrganization(organization),
    });
  } catch (error) {
    console.error("Get organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization",
      error: error.message,
    });
  }
};

// UPDATE ORGANIZATION
export const updateOrganization = async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const { id } = req.params;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const allowedFields = [
      "name",
      "industry",
      "company_size",
      "website",
      "contact_email",
      "phone",
      "address",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Organization name cannot be empty",
        });
      }

      updates.name = updates.name.trim();
    }

    if (updates.contact_email !== undefined) {
      if (
        typeof updates.contact_email !== "string" ||
        !updates.contact_email.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Contact email cannot be empty",
        });
      }

      updates.contact_email = updates.contact_email.trim().toLowerCase();
    }

    if (updates.status !== undefined) {
      updates.status = String(updates.status).toUpperCase();

      if (!["ACTIVE", "INACTIVE", "SUSPENDED"].includes(updates.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid organization status",
        });
      }
    }

    const organization = await Organization.findOneAndUpdate(
      {
        _id: id,
        tenant_id: String(tenantId),
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      data: formatOrganization(organization),
    });
  } catch (error) {
    console.error("Update organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update organization",
      error: error.message,
    });
  }
};

// DEACTIVATE ORGANIZATION
export const deactivateOrganization = async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const { id } = req.params;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization ID",
      });
    }

    const organization = await Organization.findOneAndUpdate(
      {
        _id: id,
        tenant_id: String(tenantId),
      },
      {
        $set: { status: "INACTIVE" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organization deactivated successfully",
      data: formatOrganization(organization),
    });
  } catch (error) {
    console.error("Deactivate organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate organization",
      error: error.message,
    });
  }
};

// Backward-compatible alias.
export const deleteOrganization = deactivateOrganization;
