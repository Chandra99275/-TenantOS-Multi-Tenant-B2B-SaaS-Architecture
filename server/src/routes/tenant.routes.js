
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

// Authentication required for all tenant routes
router.use(authenticate);

// Load user roles
router.use(loadUserRoles);

// Only platform administrators can manage tenants
router.use(authorizePlatformAdmin);

// POST /api/v1/tenants
// Create a new tenant
router.post("/", createTenant);

// GET /api/v1/tenants
// Get all tenants
router.get("/", getTenants);

// GET /api/v1/tenants/:id
// Get tenant details
router.get("/:id", getTenantById);

// PUT /api/v1/tenants/:id
// Update tenant details
router.put("/:id", updateTenant);

// DELETE /api/v1/tenants/:id
// Deactivate tenant
router.delete("/:id", deactivateTenant);

export default router;
