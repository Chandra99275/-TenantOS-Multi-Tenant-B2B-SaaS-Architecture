
import { Router } from "express";

import {
  register,
  registerIndividual,
  login,
  getMe,
  logout,
} from "../controllers/auth.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

const router = Router();

// ==========================================
// Public Routes
// ==========================================

// Organization registration
router.post("/register", register);

// Individual / Employee registration
router.post("/register/individual", registerIndividual);

// Login for organization and individual users
router.post("/login", login);

// ==========================================
// Protected Routes
// ==========================================

// Get logged-in user details
router.get("/me", authenticate, getMe);

// Logout
router.post("/logout", authenticate, logout);

export default router;
