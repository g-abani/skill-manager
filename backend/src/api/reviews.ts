import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  listReviews,
  getReview,
  assignReview,
  approveReview,
  rejectReview,
  requestChanges,
} from "../controllers/reviewController.js";
import { testSkill } from "../controllers/testController.js";

const router = Router();

router.use(authenticate as any);

router.get("/", listReviews as any);
router.get("/:id", getReview as any);
router.post("/:id/assign", authorize("reviewer", "admin") as any, assignReview as any);
router.post("/:id/approve", authorize("reviewer", "admin") as any, approveReview as any);
router.post("/:id/reject", authorize("reviewer", "admin") as any, rejectReview as any);
router.post("/:id/request-changes", authorize("reviewer", "admin") as any, requestChanges as any);
router.post("/:id/test", authorize("reviewer", "admin") as any, testSkill as any);

export default router;
