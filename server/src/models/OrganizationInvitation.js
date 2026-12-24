
import mongoose from "mongoose";

const organizationInvitationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },

    companyId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    roleId: {
      type: String,
      required: true,
    },

    roleName: {
      type: String,
      required: true,
    },

    invitationCode: {
      type: String,
      required: true,
    },

    tokenHash: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "cancelled", "expired"],
      default: "pending",
      index: true,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

organizationInvitationSchema.index({
  tenantId: 1,
  email: 1,
  status: 1,
});

organizationInvitationSchema.index({
  tenantId: 1,
  status: 1,
  expiresAt: 1,
});

organizationInvitationSchema.index({
  tenantId: 1,
  createdBy: 1,
  createdAt: -1,
});

const OrganizationInvitation =
  mongoose.models.OrganizationInvitation ||
  mongoose.model(
    "OrganizationInvitation",
    organizationInvitationSchema
  );

export default OrganizationInvitation;
