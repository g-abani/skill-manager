import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  listSkills,
  getSkill,
  createSkill,
  updateSkill,
  listVersions,
  getVersion,
  submitForReview,
} from "../controllers/skillController.js";
import { testSkill } from "../controllers/testController.js";

const router = Router();

router.use(authenticate as any);

router.get("/", listSkills as any);
router.post("/", authorize("author", "admin") as any, createSkill as any);
router.get("/:id", getSkill as any);
router.put("/:id", authorize("author", "admin") as any, updateSkill as any);
router.get("/:id/versions", listVersions as any);
router.get("/:id/versions/:versionId", getVersion as any);
router.post("/:id/submit", authorize("author", "admin") as any, submitForReview as any);
router.post("/:id/test", testSkill as any);

export default router;
