import { Router } from "express";

import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deactivateOrganization,
} from "../controllers/organization.controller.js";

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

// Organization administration permissions
router.use(
  authorizeRoles("organization_admin", "admin")
);

// Create an organization
router.post("/", createOrganization);

// Get organizations
router.get("/", getOrganizations);

// Get organization by ID
router.get("/:id", getOrganizationById);

// Update organization
router.put("/:id", updateOrganization);

// Deactivate organization
router.delete("/:id", deactivateOrganization);

export default router;