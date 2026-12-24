
import mongoose from "mongoose";

const organizationEmailConfigSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    provider: {
      type: String,
      enum: ["gmail", "outlook", "custom"],
      default: "gmail",
      required: true,
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
    },

    senderEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    smtpHost: {
      type: String,
      required: true,
      trim: true,
    },

    smtpPort: {
      type: Number,
      required: true,
      default: 587,
    },

    smtpSecure: {
      type: Boolean,
      default: false,
    },

    smtpUsername: {
      type: String,
      required: true,
      trim: true,
    },

    smtpPasswordEncrypted: {
      type: String,
      required: true,
      select: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

organizationEmailConfigSchema.index(
  { tenantId: 1, adminId: 1 },
  { unique: true }
);

const OrganizationEmailConfig =
  mongoose.models.OrganizationEmailConfig ||
  mongoose.model(
    "OrganizationEmailConfig",
    organizationEmailConfigSchema
  );

export default OrganizationEmailConfig;
