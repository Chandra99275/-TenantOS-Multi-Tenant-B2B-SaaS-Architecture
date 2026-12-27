
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import User from "../models/user.model.js";
import Tenant from "../models/tenant.model.js";
import OrganizationInvitation from "../models/OrganizationInvitation.js";
import env from "../config/env.js";

const SALT_ROUNDS = 12;

// Generate the same SHA-256 hash used when sending invitations.
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Generate JWT using the existing authentication structure.
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id.toString(),
      tenantId: user.tenant_id,
      email: user.email,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN || "8h",
    }
  );
};

const formatUser = (user) => ({
  id: user._id.toString(),
  tenant_id: user.tenant_id,
  username: user.username,
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  role: user.role,
  roleId: user.roleId,
  roleName: user.roleName,
  status: user.status,
  created_at: user.created_at,
});

// ============================================
// VALIDATE INVITATION
// GET /api/v1/invitations/validate?token=...
// ============================================

export const validateInvitation = async (req, res, next) => {
  try {
    const token = String(req.query.token || "").trim();

    if (!token || token.length > 500) {
      return res.status(400).json({
        success: false,
        message: "A valid invitation token is required.",
      });
    }

    const invitation = await OrganizationInvitation.findOne({
      tokenHash: hashToken(token),
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "This invitation is invalid, expired, or already used.",
      });
    }

    const tenant = await Tenant.findOne({
      _id: invitation.tenantId,
      status: "ACTIVE",
    }).select("name slug");

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "The organization workspace is unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invitation is valid.",
      data: {
        name: invitation.name,
        email: invitation.email,
        roleId: invitation.roleId,
        roleName: invitation.roleName,
        companyName: tenant.name,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================
// ACCEPT INVITATION
// POST /api/v1/invitations/accept
// ============================================

export const acceptInvitation = async (req, res, next) => {
  let createdUser = null;

  try {
    const token = String(req.body.token || "").trim();
    const username = String(req.body.username || "").trim();
    const password = req.body.password;

    if (!token || token.length > 500) {
      return res.status(400).json({
        success: false,
        message: "A valid invitation token is required.",
      });
    }

    if (username.length < 2 || username.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Username must contain 2 to 50 characters.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const tokenHash = hashToken(token);

    const invitation = await OrganizationInvitation.findOne({
      tokenHash,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).select("+tokenHash");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "This invitation is invalid, expired, or already used.",
      });
    }

    // Verify the organization is still active.
    const tenant = await Tenant.findOne({
      _id: invitation.tenantId,
      status: "ACTIVE",
    });

    if (!tenant) {
      return res.status(403).json({
        success: false,
        message: "The organization workspace is unavailable.",
      });
    }

    // The invitation email is authoritative.
    const email = invitation.email.trim().toLowerCase();

    // Prevent duplicate accounts across all organizations.
    const existingEmail = await User.findOne({ email }).lean();

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message:
          "This email address already has an account. Please sign in or contact your organization administrator.",
      });
    }

    // Get the invited name from the database, not the frontend.
    const nameParts = String(invitation.name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const firstName = nameParts.shift() || "";
    const lastName = nameParts.join(" ");

    if (firstName.length < 2) {
      return res.status(400).json({
        success: false,
        message:
          "The invitation contains an invalid employee name. Contact your organization administrator.",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    // Create employee using trusted invitation information.
    createdUser = await User.create({
      tenant_id: tenant._id.toString(),
      username,
      first_name: firstName,
      last_name: lastName,
      email,
      password_hash: hashedPassword,
      role: "employee",
      roleId: String(invitation.roleId),
      roleName: invitation.roleName,
      invitationId: invitation._id,
      status: "ACTIVE",
    });

    // Mark invitation accepted only if it is still pending.
    // This conditional update prevents accepting the same
    // invitation more than once.
    const acceptedInvitation =
      await OrganizationInvitation.findOneAndUpdate(
        {
          _id: invitation._id,
          tokenHash,
          status: "pending",
          expiresAt: { $gt: new Date() },
        },
        {
          $set: {
            status: "accepted",
          },
        },
        {
          new: true,
        }
      );

    if (!acceptedInvitation) {
      await User.deleteOne({ _id: createdUser._id });
      createdUser = null;

      return res.status(409).json({
        success: false,
        message:
          "This invitation has already been accepted or is no longer valid.",
      });
    }

    const authToken = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: "Invitation accepted. Your employee account is ready.",
      data: {
        user: formatUser(createdUser),
        tenant: {
          id: tenant._id.toString(),
          name: tenant.name,
          slug: tenant.slug,
        },
        token: authToken,
      },
    });
  } catch (error) {
    // Clean up the new account if invitation acceptance fails.
    if (createdUser) {
      try {
        await User.deleteOne({ _id: createdUser._id });
      } catch (cleanupError) {
        console.error(
          "Invitation account cleanup failed:",
          cleanupError.message
        );
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This email or username is already registered. Please use a different username or contact your administrator.",
      });
    }

    return next(error);
  }
};
