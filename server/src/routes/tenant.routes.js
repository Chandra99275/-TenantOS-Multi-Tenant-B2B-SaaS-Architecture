import { Router } from "express";

import {
  createTenant,
  getTenants,
  getTenantById,
  updateTenant,
  deactivateTenant,
} from "../controllers/tenant.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  loadUserRoles,
  authorizePlatformAdmin,
} from "../middleware/rbac.middleware.js";

const router = Router();

// All tenant-management routes require authentication
// and platform administrator privileges.
router.use(authenticate);
router.use(loadUserRoles);
router.use(authorizePlatformAdmin);

// Create a tenant
router.post("/", createTenant);

// Get all tenants
router.get("/", getTenants);

// Get a tenant by ID
router.get("/:id", getTenantById);

// Update tenant details
router.put("/:id", updateTenant);

// Deactivate a tenant
router.delete("/:id", deactivateTenant);

export default router;