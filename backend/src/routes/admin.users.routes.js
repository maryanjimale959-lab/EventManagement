import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  setUserPassword,
  setUserStatus,
  updateUser,
} from "../controllers/admin.users.controller.js";
import { requireAuth } from "../middleware/auth.js";
import requireRole from "../middleware/role.js";
import { adminActionLimiter } from "../middleware/rateLimit.js";

const router = Router();

// Account administration is admin-only throughout.
router.use(requireAuth, requireRole("admin"));

router.get("/", listUsers);
router.post("/", adminActionLimiter, createUser);
router.get("/:userId", getUser);
router.patch("/:userId", adminActionLimiter, updateUser);
router.patch("/:userId/password", adminActionLimiter, setUserPassword);
router.patch("/:userId/status", adminActionLimiter, setUserStatus);
router.delete("/:userId", adminActionLimiter, deleteUser);

export default router;
