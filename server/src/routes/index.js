
import { Router } from "express";

import authRoutes from "./auth.routes.js";
import tenantRoutes from "./tenant.routes.js";
import userRoutes from "./user.routes.js";
import organizationRoutes from "./organization.routes.js";
import invitationAcceptanceRoutes from "./invitationAcceptance.routes.js";

const router = Router();

// Existing API routes
router.use("/auth", authRoutes);
router.use("/tenants", tenantRoutes);
router.use("/users", userRoutes);
router.use("/organizations", organizationRoutes);

// Public employee invitation acceptance routes
router.use("/invitations", invitationAcceptanceRoutes);

export default router;
