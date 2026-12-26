
import mongoose from "mongoose";

const organizationMembershipSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tenant_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    role: {
      type: String,
      enum: [
        "organization_admin",
        "employee",
        "manager",
        "requester",
      ],
      default: "employee",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "ACTIVE",
        "PENDING",
        "SUSPENDED",
        "REMOVED",
      ],
      default: "ACTIVE",
    },

    joined_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    versionKey: false,
  }
);

// A user can only have one membership per organization.
organizationMembershipSchema.index(
  { user_id: 1, tenant_id: 1 },
  { unique: true }
);

const OrganizationMembership =
  mongoose.models.OrganizationMembership ||
  mongoose.model(
    "OrganizationMembership",
    organizationMembershipSchema
  );

export default OrganizationMembership;
