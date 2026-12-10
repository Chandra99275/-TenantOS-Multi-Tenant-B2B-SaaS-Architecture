import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import env from "../config/env.js";

import UserModel from "../models/user.model.js";
import TenantModel from "../models/tenant.model.js";
import RoleModel from "../models/role.model.js";

import { ApiError } from "../middleware/error.middleware.js";

const SALT_ROUNDS = 12;

class AuthService {
  // Generate JWT token
  generateToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        tenantId: user.tenant_id,
        email: user.email,
      },
      env.JWT_SECRET,
      {
        expiresIn: env.JWT_EXPIRES_IN,
      }
    );
  }

  // Register a new user
  async register(userData) {
    const {
      tenantId,
      firstName,
      lastName,
      email,
      password,
      role = "employee",
    } = userData;

    if (!tenantId || !firstName || !lastName || !email || !password) {
      throw new ApiError(400, "All required registration fields must be provided");
    }

    const tenant = await TenantModel.findById(tenantId);

    if (!tenant || tenant.status !== "ACTIVE") {
      throw new ApiError(404, "Active tenant not found");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await UserModel.findByEmail(
      normalizedEmail,
      tenantId
    );

    if (existingUser) {
      throw new ApiError(409, "Email is already registered");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await UserModel.create({
      tenant_id: tenantId,
      first_name: firstName,
      last_name: lastName,
      email: normalizedEmail,
      password_hash: passwordHash,
      status: "ACTIVE",
    });

    // Assign the requested role.
    // In production, restrict which roles can be assigned during registration.
    if (role) {
      const roleRecord = await RoleModel.findByName(role);

      if (!roleRecord) {
        throw new ApiError(400, "Invalid user role");
      }

      await RoleModel.assignToUser(
        user.id,
        roleRecord.id,
        tenantId
      );
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        tenantId: user.tenant_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        status: user.status,
      },
      token,
    };
  }

  // Login user
  async login(email, password, tenantId) {
    if (!email || !password || !tenantId) {
      throw new ApiError(400, "Email, password and tenant ID are required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findByEmail(
      normalizedEmail,
      tenantId
    );

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    if (user.status !== "ACTIVE") {
      throw new ApiError(403, "Your account is not active");
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = this.generateToken(user);

    const roles = await RoleModel.getUserRoles(
      user.id,
      tenantId
    );

    return {
      user: {
        id: user.id,
        tenantId: user.tenant_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        status: user.status,
        roles,
      },
      token,
    };
  }

  // Get authenticated user
  async getMe(userId, tenantId) {
    const user = await UserModel.findById(userId, tenantId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const roles = await RoleModel.getUserRoles(
      userId,
      tenantId
    );

    return {
      id: user.id,
      tenantId: user.tenant_id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      status: user.status,
      roles,
    };
  }
}

export default new AuthService();