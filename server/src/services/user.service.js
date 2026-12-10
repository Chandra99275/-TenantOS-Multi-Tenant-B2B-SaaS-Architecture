import bcrypt from "bcrypt";

import UserModel from "../models/user.model.js";
import RoleModel from "../models/role.model.js";

import { ApiError } from "../middleware/error.middleware.js";

const SALT_ROUNDS = 12;

class UserService {
  // Create user inside a tenant
  async createUser(tenantId, userData) {
    const {
      firstName,
      lastName,
      email,
      password,
      role = "employee",
    } = userData;

    if (!tenantId || !firstName || !lastName || !email || !password) {
      throw new ApiError(400, "Required user information is missing");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await UserModel.findByEmail(
      normalizedEmail,
      tenantId
    );

    if (existingUser) {
      throw new ApiError(409, "User already exists in this tenant");
    }

    const passwordHash = await bcrypt.hash(
      password,
      SALT_ROUNDS
    );

    const user = await UserModel.create({
      tenant_id: tenantId,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      status: "ACTIVE",
    });

    if (role) {
      const roleRecord = await RoleModel.findByName(role);

      if (!roleRecord) {
        throw new ApiError(400, "Invalid role specified");
      }

      await RoleModel.assignToUser(
        user.id,
        roleRecord.id,
        tenantId
      );
    }

    return {
      id: user.id,
      tenantId: user.tenant_id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      status: user.status,
    };
  }

  // Get all users in a tenant
  async getAllUsers(tenantId, options = {}) {
    const page = Math.max(Number(options.page) || 1, 1);

    const limit = Math.min(
      Math.max(Number(options.limit) || 10, 1),
      100
    );

    const offset = (page - 1) * limit;

    const [users, total] = await Promise.all([
      UserModel.findAll(tenantId, { limit, offset }),
      UserModel.count(tenantId),
    ]);

    return {
      users: users.map((user) => ({
        id: user.id,
        tenantId: user.tenant_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        status: user.status,
        createdAt: user.created_at,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get user by ID
  async getUserById(userId, tenantId) {
    const user = await UserModel.findById(userId, tenantId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return {
      id: user.id,
      tenantId: user.tenant_id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      status: user.status,
      createdAt: user.created_at,
    };
  }

  // Update user
  async updateUser(userId, tenantId, updateData) {
    const user = await UserModel.findById(userId, tenantId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const allowedUpdates = {};

    if (updateData.firstName !== undefined) {
      allowedUpdates.first_name = updateData.firstName.trim();
    }

    if (updateData.lastName !== undefined) {
      allowedUpdates.last_name = updateData.lastName.trim();
    }

    if (updateData.email !== undefined) {
      const normalizedEmail = updateData.email.trim().toLowerCase();

      const existingUser = await UserModel.findByEmail(
        normalizedEmail,
        tenantId
      );

      if (existingUser && existingUser.id !== userId) {
        throw new ApiError(409, "Email is already in use");
      }

      allowedUpdates.email = normalizedEmail;
    }

    if (updateData.status !== undefined) {
      allowedUpdates.status = updateData.status;
    }

    if (Object.keys(allowedUpdates).length === 0) {
      throw new ApiError(400, "No valid fields provided for update");
    }

    return UserModel.update(
      userId,
      tenantId,
      allowedUpdates
    );
  }

  // Change user password
  async updatePassword(userId, tenantId, currentPassword, newPassword) {
    const user = await UserModel.findById(userId, tenantId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password_hash
    );

    if (!passwordMatches) {
      throw new ApiError(401, "Current password is incorrect");
    }

    const passwordHash = await bcrypt.hash(
      newPassword,
      SALT_ROUNDS
    );

    await UserModel.updatePassword(
      userId,
      tenantId,
      passwordHash
    );

    return {
      message: "Password updated successfully",
    };
  }

  // Deactivate user
  async deactivateUser(userId, tenantId) {
    const user = await UserModel.findById(userId, tenantId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.status === "INACTIVE") {
      throw new ApiError(400, "User is already deactivated");
    }

    await UserModel.deactivate(userId, tenantId);

    return {
      message: "User deactivated successfully",
    };
  }
}

export default new UserService();