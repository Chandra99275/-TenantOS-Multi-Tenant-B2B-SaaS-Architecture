
import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    tenant_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      default: null,
      trim: true,
    },

    permissions: {
      type: [String],
      default: [],
    },

    isSystem: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    versionKey: false,
    collection: "roles",
  }
);

roleSchema.index(
  { tenant_id: 1, name: 1 },
  { unique: true }
);

const Role =
  mongoose.models.Role ||
  mongoose.model("Role", roleSchema);

export default Role;
