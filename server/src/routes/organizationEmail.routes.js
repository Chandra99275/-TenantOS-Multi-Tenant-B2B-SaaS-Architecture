
import mongoose from "mongoose";

const organizationEmailConfigSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },

    provider: {
      type: String,
      enum: ["gmail", "outlook", "custom"],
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
      min: 1,
      max: 65535,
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
  { timestamps: true }
);

// Each admin gets one email configuration per organization.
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
