import { Router } from "express";

import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  resolveTenant,
  attachTenantContext,
} from "../middleware/tenant.middleware.js";

import {
  loadUserRoles,
  authorizeRoles,
} from "../middleware/rbac.middleware.js";

const router = Router();

// Authentication and tenant isolation
router.use(authenticate);
router.use(resolveTenant);
router.use(attachTenantContext);
router.use(loadUserRoles);

// Only authorized organization administrators can manage users
router.use(
  authorizeRoles("organization_admin", "admin")
);

// Create a user
router.post("/", createUser);

// Get users belonging to the authenticated tenant
router.get("/", getUsers);

// Get a specific user
router.get("/:id", getUserById);

// Update user details
router.put("/:id", updateUser);

// Deactivate a user
router.delete("/:id", deactivateUser);

export default router;