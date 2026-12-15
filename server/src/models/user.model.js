import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    tenant_id: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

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
    },

    last_name: {
      type: String,
      trim: true,
      default: "",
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

    role: {
      type: String,
      enum: [
        "organization_admin",
        "employee",
        "manager",
        "requester",
      ],
      default: "organization_admin",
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

// Same email can exist in different companies.
// Within one company, email must be unique.
userSchema.index(
  {
    email: 1,
    tenant_id: 1,
  },
  {
    unique: true,
  }
);

// Username uniqueness within a company.
userSchema.index(
  {
    username: 1,
    tenant_id: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      username: { $type: "string" },
    },
  }
);

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;