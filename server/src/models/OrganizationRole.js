
import mongoose from "mongoose";

const organizationRoleSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },

    description: {
      type: String,
      default: "",
      maxlength: 300,
    },

    permissions: {
      type: [String],
      default: ["profile"],
    },

    color: {
      type: String,
      default: "#4169e1",
    },

    isSystem: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Role names must be unique within each organization.
organizationRoleSchema.index(
  { tenantId: 1, name: 1 },
  { unique: true }
);

const OrganizationRole =
  mongoose.models.OrganizationRole ||
  mongoose.model("OrganizationRole", organizationRoleSchema);

export default OrganizationRole;
