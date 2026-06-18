import type { Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Skill } from "../entities/Skill.js";
import { SkillVersion } from "../entities/SkillVersion.js";
import { Review } from "../entities/Review.js";
import { parseSkillContent, validateSkillContent } from "../utils/skillParser.js";
import type { AuthRequest } from "../types/index.js";

const skillRepo = () => AppDataSource.getRepository(Skill);
const versionRepo = () => AppDataSource.getRepository(SkillVersion);
const reviewRepo = () => AppDataSource.getRepository(Review);

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function listSkills(req: AuthRequest, res: Response): Promise<void> {
  const user = req.user!;
  let where: Record<string, unknown> = {};

  if (user.role === "author") {
    where = { createdById: user.userId };
  }

  const skills = await skillRepo().find({
    where,
    relations: ["createdBy"],
    order: { updatedAt: "DESC" },
  });

  res.json(
    skills.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      status: s.status,
      currentVersionId: s.currentVersionId,
      publishedVersionId: s.publishedVersionId,
      createdBy: { id: s.createdBy.id, name: s.createdBy.name, email: s.createdBy.email },
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }))
  );
}

export async function getSkill(req: AuthRequest, res: Response): Promise<void> {
  const skill = await skillRepo().findOne({
    where: { id: req.params.id },
    relations: ["createdBy"],
  });

  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  let currentVersion: SkillVersion | null = null;
  if (skill.currentVersionId) {
    currentVersion = await versionRepo().findOne({
      where: { id: skill.currentVersionId },
    });
  }

  res.json({
    id: skill.id,
    name: skill.name,
    slug: skill.slug,
    status: skill.status,
    currentVersionId: skill.currentVersionId,
    publishedVersionId: skill.publishedVersionId,
    createdBy: { id: skill.createdBy.id, name: skill.createdBy.name, email: skill.createdBy.email },
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
    currentVersion: currentVersion
      ? {
          id: currentVersion.id,
          versionNumber: currentVersion.versionNumber,
          content: currentVersion.content,
          frontmatterName: currentVersion.frontmatterName,
          frontmatterDescription: currentVersion.frontmatterDescription,
          changeSummary: currentVersion.changeSummary,
          createdAt: currentVersion.createdAt,
        }
      : null,
  });
}

export async function createSkill(req: AuthRequest, res: Response): Promise<void> {
  const { content, changeSummary } = req.body;

  const validation = validateSkillContent(content);
  if (!validation.valid) {
    res.status(400).json({ error: "Invalid skill content", details: validation.errors });
    return;
  }

  const parsed = parseSkillContent(content)!;
  const slug = slugify(parsed.name);

  const existing = await skillRepo().findOne({ where: [{ name: parsed.name }, { slug }] });
  if (existing) {
    res.status(409).json({ error: "A skill with this name already exists" });
    return;
  }

  const skill = skillRepo().create({
    name: parsed.name,
    slug,
    status: "draft",
    createdById: req.user!.userId,
  });

  await skillRepo().save(skill);

  const version = versionRepo().create({
    skillId: skill.id,
    versionNumber: 1,
    content,
    frontmatterName: parsed.name,
    frontmatterDescription: parsed.description,
    changeSummary: changeSummary || "Initial version",
    createdById: req.user!.userId,
  });

  await versionRepo().save(version);

  skill.currentVersionId = version.id;
  await skillRepo().save(skill);

  res.status(201).json({
    id: skill.id,
    name: skill.name,
    slug: skill.slug,
    status: skill.status,
    currentVersionId: version.id,
    versionNumber: version.versionNumber,
  });
}

export async function updateSkill(req: AuthRequest, res: Response): Promise<void> {
  const { content, changeSummary } = req.body;

  const skill = await skillRepo().findOne({ where: { id: req.params.id } });
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  if (skill.createdById !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "You can only edit your own skills" });
    return;
  }

  if (skill.status === "in_review") {
    res.status(400).json({ error: "Cannot edit a skill that is currently in review" });
    return;
  }

  const validation = validateSkillContent(content);
  if (!validation.valid) {
    res.status(400).json({ error: "Invalid skill content", details: validation.errors });
    return;
  }

  const parsed = parseSkillContent(content)!;

  const latestVersion = await versionRepo().findOne({
    where: { skillId: skill.id },
    order: { versionNumber: "DESC" },
  });

  const nextVersion = (latestVersion?.versionNumber ?? 0) + 1;

  const version = versionRepo().create({
    skillId: skill.id,
    versionNumber: nextVersion,
    content,
    frontmatterName: parsed.name,
    frontmatterDescription: parsed.description,
    changeSummary: changeSummary || `Version ${nextVersion}`,
    createdById: req.user!.userId,
  });

  await versionRepo().save(version);

  skill.currentVersionId = version.id;
  skill.name = parsed.name;
  skill.slug = slugify(parsed.name);
  if (skill.status === "changes_requested") {
    skill.status = "draft";
  }
  await skillRepo().save(skill);

  res.json({
    id: skill.id,
    name: skill.name,
    status: skill.status,
    currentVersionId: version.id,
    versionNumber: version.versionNumber,
  });
}

export async function listVersions(req: AuthRequest, res: Response): Promise<void> {
  const versions = await versionRepo().find({
    where: { skillId: req.params.id },
    relations: ["createdBy"],
    order: { versionNumber: "DESC" },
  });

  res.json(
    versions.map((v) => ({
      id: v.id,
      versionNumber: v.versionNumber,
      frontmatterName: v.frontmatterName,
      changeSummary: v.changeSummary,
      createdBy: { id: v.createdBy.id, name: v.createdBy.name },
      createdAt: v.createdAt,
    }))
  );
}

export async function getVersion(req: AuthRequest, res: Response): Promise<void> {
  const version = await versionRepo().findOne({
    where: { id: req.params.versionId, skillId: req.params.id },
    relations: ["createdBy"],
  });

  if (!version) {
    res.status(404).json({ error: "Version not found" });
    return;
  }

  res.json({
    id: version.id,
    versionNumber: version.versionNumber,
    content: version.content,
    frontmatterName: version.frontmatterName,
    frontmatterDescription: version.frontmatterDescription,
    changeSummary: version.changeSummary,
    createdBy: { id: version.createdBy.id, name: version.createdBy.name },
    createdAt: version.createdAt,
  });
}

export async function submitForReview(req: AuthRequest, res: Response): Promise<void> {
  const { reviewerId } = req.body;

  const skill = await skillRepo().findOne({ where: { id: req.params.id } });
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  if (skill.createdById !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "You can only submit your own skills for review" });
    return;
  }

  if (!skill.currentVersionId) {
    res.status(400).json({ error: "Skill has no content to review" });
    return;
  }

  if (skill.status === "in_review") {
    res.status(400).json({ error: "Skill is already in review" });
    return;
  }

  const review = reviewRepo().create({
    skillId: skill.id,
    versionId: skill.currentVersionId,
    reviewerId: reviewerId || null,
    status: reviewerId ? "in_progress" : "pending",
    requestedById: req.user!.userId,
  });

  await reviewRepo().save(review);

  skill.status = "in_review";
  await skillRepo().save(skill);

  res.status(201).json({
    reviewId: review.id,
    skillId: skill.id,
    status: skill.status,
  });
}
