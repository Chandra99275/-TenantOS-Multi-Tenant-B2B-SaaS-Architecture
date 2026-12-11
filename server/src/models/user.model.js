
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    tenant_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    first_name: {
      type: String,
      required: true,
      trim: true,
    },

    last_name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    password_hash: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
      default: "ACTIVE",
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

// An email can exist in different tenants,
// but only once within the same tenant.
userSchema.index(
  {
    email: 1,
    tenant_id: 1,
  },
  {
    unique: true,
  }
);

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;
