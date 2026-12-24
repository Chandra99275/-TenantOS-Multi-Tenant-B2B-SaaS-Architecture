
import { Router } from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import nodemailer from "nodemailer";

import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deactivateOrganization,
} from "../controllers/organization.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  resolveTenant,
  attachTenantContext,
} from "../middleware/tenant.middleware.js";

import {
  loadUserRoles,
  authorizeRoles,
} from "../middleware/rbac.middleware.js";

import OrganizationRole from "../models/OrganizationRole.js";
import OrganizationInvitation from "../models/OrganizationInvitation.js";
import OrganizationEmailConfig from "../models/OrganizationEmailConfig.js";

const router = Router();

// ==================================================
// AUTHENTICATION, TENANT ISOLATION AND RBAC
// ==================================================

router.use(authenticate);
router.use(resolveTenant);
router.use(attachTenantContext);
router.use(loadUserRoles);
router.use(authorizeRoles("organization_admin", "admin"));

// ==================================================
// CONSTANTS AND HELPERS
// ==================================================

const DEFAULT_ROLES = {
  owner: "Organization Owner",
  admin: "Administrator",
  manager: "Manager",
  finance: "Finance",
  employee: "Employee",
};

function getTenantId(req) {
  return (
    req.tenantContext?.tenantId ||
    req.tenantContext?._id ||
    req.tenant?.tenantId ||
    req.tenant?.id ||
    req.tenant?._id ||
    req.user?.tenantId ||
    req.user?.tenant_id ||
    req.tenantId ||
    null
  );
}

function getActorId(req) {
  return req.user?._id || req.user?.id || null;
}

function getCompanyDetails(req) {
  const context = req.tenantContext || req.tenant || {};
  const tenantId = getTenantId(req);

  const companyId =
    context.companyId ||
    context.companyIdentificationId ||
    context.tenantId ||
    String(tenantId);

  const companyName =
    context.companyName ||
    context.name ||
    req.organization?.name ||
    req.user?.organizationName ||
    req.user?.organization_name ||
    process.env.DEFAULT_COMPANY_NAME ||
    "Your organization";

  return {
    tenantId,
    companyId: String(companyId),
    companyName,
  };
}

function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

function generateInvitationCode() {
  return crypto.randomBytes(5).toString("hex").toUpperCase();
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function getEncryptionKey() {
  const key = process.env.EMAIL_ENCRYPTION_KEY;

  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error(
      "EMAIL_ENCRYPTION_KEY must be a 64-character hexadecimal key."
    );
  }

  return Buffer.from(key, "hex");
}

function encryptPassword(password) {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);

  return [
    iv.toString("hex"),
    cipher.getAuthTag().toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function decryptPassword(encryptedValue) {
  if (!encryptedValue || typeof encryptedValue !== "string") {
    throw new Error("Stored SMTP password is missing.");
  }

  const [ivHex, tagHex, dataHex] = encryptedValue.split(":");

  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Stored SMTP credentials have an invalid format.");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

function publicEmailSettings(config) {
  if (!config) return null;

  return {
    provider: config.provider,
    senderName: config.senderName,
    senderEmail: config.senderEmail,
    smtpHost: config.smtpHost,
    smtpPort: config.smtpPort,
    smtpSecure: config.smtpSecure,
    smtpUsername: config.smtpUsername,
    isVerified: config.isVerified,
    isActive: config.isActive,
  };
}

async function getAdminEmailConfig(tenantId, adminId) {
  if (!tenantId || !adminId) {
    const error = new Error("Tenant or admin identity is missing.");
    error.statusCode = 401;
    throw error;
  }

  const config = await OrganizationEmailConfig.findOne({
    tenantId,
    adminId,
    isActive: true,
  }).select("+smtpPasswordEncrypted");

  if (!config) {
    const error = new Error(
      "Email settings are not configured for this admin. Configure and verify your email first."
    );
    error.statusCode = 409;
    throw error;
  }

  if (!config.isVerified) {
    const error = new Error(
      "Your email configuration has not been verified."
    );
    error.statusCode = 409;
    throw error;
  }

  return config;
}

function createAdminMailer(config) {
  const password = decryptPassword(config.smtpPasswordEncrypted);

  return nodemailer.createTransport({
    host: config.smtpHost,
    port: Number(config.smtpPort),
    secure: Boolean(config.smtpSecure),
    auth: {
      user: config.smtpUsername,
      pass: password,
    },
  });
}

// ==================================================
// INVITATION EMAIL
// ==================================================

async function sendInvitationEmail({
  transporter,
  senderName,
  senderEmail,
  name,
  email,
  companyName,
  companyId,
  roleName,
  invitationCode,
  token,
  expiresAt,
}) {
  if (!transporter) {
    throw new Error("Admin email transporter is missing.");
  }

  const clientUrl = (
    process.env.CLIENT_URL || "http://localhost:5173"
  ).replace(/\/$/, "");

  const invitationUrl =
    `${clientUrl}/accept-invitation?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: `"${senderName || companyName}" <${senderEmail}>`,
    to: email,
    subject: `Invitation to join ${companyName}`,

    text: `
Hello ${name},

You have been invited to join ${companyName} on TenantOS.

Company Identification ID: ${companyId}
Invitation Code: ${invitationCode}
Assigned Role: ${roleName}

Accept your invitation:
${invitationUrl}

This invitation expires on ${expiresAt.toUTCString()}.

The invitation code is temporary and should only be used once.
    `,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033">
        <h2>You are invited to join ${escapeHtml(companyName)}</h2>

        <p>Hello ${escapeHtml(name)},</p>

        <p>
          You have been invited to join
          <strong>${escapeHtml(companyName)}</strong>
          on TenantOS.
        </p>

        <div style="background:#f3f6fb;padding:20px;border-radius:10px">
          <p>
            <strong>Company Identification ID</strong><br>
            ${escapeHtml(companyId)}
          </p>

          <p>
            <strong>Invitation Code</strong><br>
            <span style="font-size:22px;letter-spacing:3px">
              ${escapeHtml(invitationCode)}
            </span>
          </p>

          <p>
            <strong>Assigned Role</strong><br>
            ${escapeHtml(roleName)}
          </p>
        </div>

        <p style="margin-top:25px">
          <a
            href="${escapeHtml(invitationUrl)}"
            style="background:#315fe8;color:white;padding:13px 22px;text-decoration:none;border-radius:7px"
          >
            Accept Invitation
          </a>
        </p>

        <p>
          Invitation expires:
          ${escapeHtml(expiresAt.toUTCString())}
        </p>

        <p style="font-size:12px;color:#777">
          If you were not expecting this invitation, you can ignore this email.
        </p>
      </div>
    `,
  });
}

// ==================================================
// ORGANIZATION ROLE MANAGEMENT
// ==================================================

// GET /api/v1/organizations/roles
router.get("/roles", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant context not found.",
      });
    }

    const roles = await OrganizationRole.find({
      tenantId,
    }).sort({ createdAt: 1 });

    return res.json({
      success: true,
      data: {
        roles: roles.map((role) => ({
          ...role.toObject(),
          id: String(role._id),
          system: role.isSystem,
        })),
      },
    });
  } catch (error) {
    console.error("GET organization roles:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization roles.",
      error: error.message,
    });
  }
});

// POST /api/v1/organizations/roles
router.post("/roles", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Tenant context not found.",
      });
    }

    const {
      name,
      description = "",
      permissions = ["profile"],
      color = "#4169e1",
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Role name is required.",
      });
    }

    if (!Array.isArray(permissions)) {
      return res.status(400).json({
        success: false,
        message: "Permissions must be an array.",
      });
    }

    const role = await OrganizationRole.create({
      tenantId,
      name: name.trim(),
      description,
      permissions,
      color,
      isSystem: false,
      createdBy: getActorId(req),
    });

    return res.status(201).json({
      success: true,
      message: "Organization role created successfully.",
      data: {
        ...role.toObject(),
        id: String(role._id),
        system: false,
      },
    });
  } catch (error) {
    console.error("POST organization role:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "A role with this name already exists."
          : "Failed to create role.",
      error: error.message,
    });
  }
});

// PUT /api/v1/organizations/roles/:id
router.put("/roles/:id", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID.",
      });
    }

    const role = await OrganizationRole.findOneAndUpdate(
      {
        _id: req.params.id,
        tenantId,
        isSystem: false,
      },
      {
        $set: {
          name: req.body.name,
          description: req.body.description || "",
          permissions: Array.isArray(req.body.permissions)
            ? req.body.permissions
            : [],
          color: req.body.color || "#4169e1",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Custom organization role not found.",
      });
    }

    return res.json({
      success: true,
      message: "Role updated successfully.",
      data: {
        ...role.toObject(),
        id: String(role._id),
      },
    });
  } catch (error) {
    console.error("PUT organization role:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: "Failed to update organization role.",
      error: error.message,
    });
  }
});

// DELETE /api/v1/organizations/roles/:id
router.delete("/roles/:id", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID.",
      });
    }

    const role = await OrganizationRole.findOneAndDelete({
      _id: req.params.id,
      tenantId,
      isSystem: false,
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Custom organization role not found.",
      });
    }

    return res.json({
      success: true,
      message: "Organization role deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE organization role:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete organization role.",
      error: error.message,
    });
  }
});

// ==================================================
// ADMIN EMAIL SETTINGS
// These routes must be before the generic /:id routes.
// ==================================================

// GET /api/v1/organizations/email-settings
router.get("/email-settings", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const adminId = getActorId(req);

    if (!tenantId || !adminId) {
      return res.status(401).json({
        success: false,
        message: "Tenant or admin identity not found.",
      });
    }

    const config = await OrganizationEmailConfig.findOne({
      tenantId,
      adminId,
    });

    return res.json({
      success: true,
      settings: publicEmailSettings(config),
    });
  } catch (error) {
    console.error("GET email settings:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load email settings.",
      error: error.message,
    });
  }
});

// PUT /api/v1/organizations/email-settings
router.put("/email-settings", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const adminId = getActorId(req);

    if (!tenantId || !adminId) {
      return res.status(401).json({
        success: false,
        message: "Tenant or admin identity not found.",
      });
    }

    const {
      provider = "gmail",
      senderName,
      senderEmail,
      smtpHost,
      smtpPort = 587,
      smtpSecure = false,
      smtpUsername,
      smtpPassword,
    } = req.body;

    const normalizedEmail = String(senderEmail || "")
      .trim()
      .toLowerCase();

    if (
      !senderName?.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      !smtpHost?.trim() ||
      !smtpUsername?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid sender name, email, SMTP host and username.",
      });
    }

    if (!["gmail", "outlook", "custom"].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported email provider.",
      });
    }

    const port = Number(smtpPort);
    const secure = smtpSecure === true || smtpSecure === "true";

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return res.status(400).json({
        success: false,
        message: "SMTP port must be between 1 and 65535.",
      });
    }

    const existing = await OrganizationEmailConfig.findOne({
      tenantId,
      adminId,
    }).select("+smtpPasswordEncrypted");

    // Gmail App Passwords are often displayed with spaces.
    const submittedPassword = String(smtpPassword || "").trim();
    const password = provider === "gmail"
      ? submittedPassword.replace(/\s/g, "")
      : submittedPassword;

    if (!password && !existing) {
      return res.status(400).json({
        success: false,
        message: "SMTP password or Gmail App Password is required.",
      });
    }

    const passwordToVerify = password
      ? password
      : decryptPassword(existing.smtpPasswordEncrypted);

    const transporter = nodemailer.createTransport({
      host: smtpHost.trim(),
      port,
      secure,
      auth: {
        user: smtpUsername.trim(),
        pass: passwordToVerify,
      },
    });

    // Verify SMTP credentials before saving.
    await transporter.verify();

    const encryptedPassword = password
      ? encryptPassword(password)
      : existing.smtpPasswordEncrypted;

    const config = await OrganizationEmailConfig.findOneAndUpdate(
      { tenantId, adminId },
      {
        $set: {
          provider,
          senderName: senderName.trim(),
          senderEmail: normalizedEmail,
          smtpHost: smtpHost.trim(),
          smtpPort: port,
          smtpSecure: secure,
          smtpUsername: smtpUsername.trim(),
          smtpPasswordEncrypted: encryptedPassword,
          isVerified: true,
          isActive: true,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      success: true,
      message: "Email settings verified and saved successfully.",
      settings: publicEmailSettings(config),
    });
  } catch (error) {
    console.error("PUT email settings:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to verify or save email settings.",
      error: error.message,
    });
  }
});

// DELETE /api/v1/organizations/email-settings
router.delete("/email-settings", async (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const adminId = getActorId(req);

    if (!tenantId || !adminId) {
      return res.status(401).json({
        success: false,
        message: "Tenant or admin identity not found.",
      });
    }

    await OrganizationEmailConfig.deleteOne({
      tenantId,
      adminId,
    });

    return res.json({
      success: true,
      message: "Your email settings have been removed.",
    });
  } catch (error) {
    console.error("DELETE email settings:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete email settings.",
      error: error.message,
    });
  }
});

// ==================================================
// ORGANIZATION INVITATIONS
// ==================================================

// GET /api/v1/organizations/invitations
router.get("/invitations", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    const invitations = await OrganizationInvitation.find({
      tenantId,
    })
      .select("-tokenHash")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: {
        invitations: invitations.map((invitation) => ({
          ...invitation.toObject(),
          id: String(invitation._id),
          code: invitation.invitationCode,
        })),
      },
    });
  } catch (error) {
    console.error("GET invitations:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch invitations.",
      error: error.message,
    });
  }
});

// POST /api/v1/organizations/invitations
router.post("/invitations", async (req, res) => {
  let createdInvitationId = null;

  try {
    const tenantId = getTenantId(req);
    const adminId = getActorId(req);

    if (!tenantId || !adminId) {
      return res.status(401).json({
        success: false,
        message: "Tenant or admin identity not found.",
      });
    }

    const { name, email, roleId } = req.body;

    const normalizedEmail = String(email || "")
      .trim()
      .toLowerCase();

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!name?.trim() || !validEmail || !roleId) {
      return res.status(400).json({
        success: false,
        message: "Name, valid email, and role are required.",
      });
    }

    // Use the currently authenticated admin's email account.
    const emailConfig = await getAdminEmailConfig(
      tenantId,
      adminId
    );

    const transporter = createAdminMailer(emailConfig);

    const { companyId, companyName } = getCompanyDetails(req);

    const customRole = mongoose.isValidObjectId(String(roleId))
      ? await OrganizationRole.findOne({
          _id: roleId,
          tenantId,
        })
      : null;

    const roleName =
      customRole?.name || DEFAULT_ROLES[roleId];

    if (!roleName) {
      return res.status(400).json({
        success: false,
        message: "Selected role is invalid for this organization.",
      });
    }

    const existingInvitation = await OrganizationInvitation.findOne({
      tenantId,
      email: normalizedEmail,
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (existingInvitation) {
      return res.status(409).json({
        success: false,
        message: "A pending invitation already exists for this email.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const invitationCode = generateInvitationCode();

    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    const invitation = await OrganizationInvitation.create({
      tenantId,
      companyId,
      name: name.trim(),
      email: normalizedEmail,
      roleId: String(roleId),
      roleName,
      invitationCode,
      tokenHash: hashToken(token),
      expiresAt,
      createdBy: adminId,
    });

    createdInvitationId = invitation._id;

    await sendInvitationEmail({
      transporter,
      senderName: emailConfig.senderName,
      senderEmail: emailConfig.senderEmail,
      name: name.trim(),
      email: normalizedEmail,
      companyName,
      companyId,
      roleName,
      invitationCode,
      token,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: "Invitation email sent successfully.",
      data: {
        id: String(invitation._id),
        name: invitation.name,
        email: invitation.email,
        roleId: invitation.roleId,
        roleName: invitation.roleName,
        invitationCode: invitation.invitationCode,
        status: invitation.status,
        createdAt: invitation.createdAt,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    console.error("POST invitation:", error);

    if (createdInvitationId) {
      await OrganizationInvitation.deleteOne({
        _id: createdInvitationId,
        tenantId: getTenantId(req),
      }).catch((deleteError) => {
        console.error("Failed to remove unsent invitation:", deleteError);
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: "Failed to create or send invitation.",
      error: error.message,
    });
  }
});

// POST /api/v1/organizations/invitations/:id/resend
router.post("/invitations/:id/resend", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID.",
      });
    }

    const invitation = await OrganizationInvitation.findOne({
      _id: req.params.id,
      tenantId,
      status: "pending",
    });

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found.",
      });
    }

    if (invitation.expiresAt <= new Date()) {
      invitation.status = "expired";
      await invitation.save();

      return res.status(410).json({
        success: false,
        message: "Invitation has expired.",
      });
    }

    if (!invitation.createdBy) {
      return res.status(409).json({
        success: false,
        message: "Original invitation creator is missing.",
      });
    }

    // Resend using the original creator's configured email account.
    const emailConfig = await getAdminEmailConfig(
      tenantId,
      invitation.createdBy
    );

    const transporter = createAdminMailer(emailConfig);

    const { companyId, companyName } = getCompanyDetails(req);

    const token = crypto.randomBytes(32).toString("hex");
    const invitationCode = generateInvitationCode();

    // Send before replacing the stored invitation token.
    await sendInvitationEmail({
      transporter,
      senderName: emailConfig.senderName,
      senderEmail: emailConfig.senderEmail,
      name: invitation.name,
      email: invitation.email,
      companyName,
      companyId,
      roleName: invitation.roleName,
      invitationCode,
      token,
      expiresAt: invitation.expiresAt,
    });

    invitation.tokenHash = hashToken(token);
    invitation.invitationCode = invitationCode;
    invitation.sentAt = new Date();

    await invitation.save();

    return res.json({
      success: true,
      message: "Invitation resent successfully.",
    });
  } catch (error) {
    console.error("POST resend invitation:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: "Failed to resend invitation.",
      error: error.message,
    });
  }
});

// DELETE /api/v1/organizations/invitations/:id
router.delete("/invitations/:id", async (req, res) => {
  try {
    const tenantId = getTenantId(req);

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID.",
      });
    }

    const invitation = await OrganizationInvitation.findOneAndUpdate(
      {
        _id: req.params.id,
        tenantId,
        status: "pending",
      },
      {
        $set: {
          status: "cancelled",
        },
      },
      {
        new: true,
      }
    );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found.",
      });
    }

    return res.json({
      success: true,
      message: "Invitation cancelled successfully.",
    });
  } catch (error) {
    console.error("DELETE invitation:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel invitation.",
      error: error.message,
    });
  }
});

// ==================================================
// EXISTING ORGANIZATION MANAGEMENT
// Keep generic /:id routes LAST.
// ==================================================

// POST /api/v1/organizations
router.post("/", createOrganization);

// GET /api/v1/organizations
router.get("/", getOrganizations);

// GET /api/v1/organizations/:id
router.get("/:id", getOrganizationById);

// PUT /api/v1/organizations/:id
router.put("/:id", updateOrganization);

// DELETE /api/v1/organizations/:id
router.delete("/:id", deactivateOrganization);

export default router;
