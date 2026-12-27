
import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  validateInvitation,
  acceptInvitation,
} from "../controllers/invitationAcceptance.controller.js";

const router = Router();

const invitationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many invitation attempts. Please try again later.",
  },
});

// Public routes: employees do not need an account to use these.
router.get("/validate", invitationLimiter, validateInvitation);
router.post("/accept", invitationLimiter, acceptInvitation);

export default router;
