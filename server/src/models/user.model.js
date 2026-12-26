
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Organization / tenant identifier
    tenant_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // User account details
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    first_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    last_name: {
      type: String,
      trim: true,
      default: "",
      maxlength: 50,
    },

    // Email must be unique within the database
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    // Password is never returned in normal queries
    password_hash: {
      type: String,
      required: true,
      select: false,
    },

    // User role
    role: {
      type: String,
      enum: [
        "organization_admin",
        "employee",
        "manager",
        "requester",
      ],
      default: "organization_admin",
      required: true,
    },

    // Account status
    status: {
      type: String,
      enum: [
        "ACTIVE",
        "INACTIVE",
        "SUSPENDED",
      ],
      default: "ACTIVE",
      index: true,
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

// Username must be unique inside an organization.
userSchema.index(
  {
    username: 1,
    tenant_id: 1,
  },
  {
    unique: true,
    name: "unique_username_per_tenant",
  }
);

// Useful for finding active users within a tenant.
userSchema.index(
  {
    tenant_id: 1,
    status: 1,
  },
  {
    name: "tenant_user_status_index",
  }
);

// Prevent model recompilation errors.
const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;
