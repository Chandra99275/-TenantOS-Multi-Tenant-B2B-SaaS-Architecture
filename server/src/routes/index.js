import { Router } from "express";

import authRoutes from "./auth.routes.js";
import tenantRoutes from "./tenant.routes.js";
import userRoutes from "./user.routes.js";
import organizationRoutes from "./organization.routes.js";

const router = Router();

// API routes
router.use("/auth", authRoutes);
router.use("/tenants", tenantRoutes);
router.use("/users", userRoutes);
router.use("/organizations", organizationRoutes);

export default router;