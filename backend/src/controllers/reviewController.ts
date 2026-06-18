import type { Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Review } from "../entities/Review.js";
import { Skill } from "../entities/Skill.js";
import type { AuthRequest } from "../types/index.js";

const reviewRepo = () => AppDataSource.getRepository(Review);
const skillRepo = () => AppDataSource.getRepository(Skill);

export async function listReviews(req: AuthRequest, res: Response): Promise<void> {
  const user = req.user!;
  let where: Record<string, unknown>[] = [];

  if (user.role === "reviewer") {
    where = [
      { reviewerId: user.userId },
      { reviewerId: null as unknown as string, status: "pending" as const },
    ];
  } else if (user.role === "author") {
    where = [{ requestedById: user.userId }];
  }

  const reviews = await reviewRepo().find({
    where: where.length > 0 ? where : undefined,
    relations: ["skill", "version", "reviewer", "requestedBy"],
    order: { createdAt: "DESC" },
  });

  res.json(
    reviews.map((r) => ({
      id: r.id,
      status: r.status,
      feedback: r.feedback,
      skill: { id: r.skill.id, name: r.skill.name, slug: r.skill.slug, status: r.skill.status },
      version: {
        id: r.version.id,
        versionNumber: r.version.versionNumber,
        frontmatterName: r.version.frontmatterName,
      },
      reviewer: r.reviewer
        ? { id: r.reviewer.id, name: r.reviewer.name, email: r.reviewer.email }
        : null,
      requestedBy: { id: r.requestedBy.id, name: r.requestedBy.name },
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }))
  );
}

export async function getReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await reviewRepo().findOne({
    where: { id: req.params.id },
    relations: ["skill", "version", "reviewer", "requestedBy"],
  });

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  res.json({
    id: review.id,
    status: review.status,
    feedback: review.feedback,
    testResults: review.testResults,
    skill: { id: review.skill.id, name: review.skill.name, slug: review.skill.slug, status: review.skill.status },
    version: {
      id: review.version.id,
      versionNumber: review.version.versionNumber,
      content: review.version.content,
      frontmatterName: review.version.frontmatterName,
      frontmatterDescription: review.version.frontmatterDescription,
    },
    reviewer: review.reviewer
      ? { id: review.reviewer.id, name: review.reviewer.name, email: review.reviewer.email }
      : null,
    requestedBy: { id: review.requestedBy.id, name: review.requestedBy.name },
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  });
}

export async function assignReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await reviewRepo().findOne({
    where: { id: req.params.id },
    relations: ["skill"],
  });

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  if (review.status !== "pending") {
    res.status(400).json({ error: "Review is not in pending state" });
    return;
  }

  review.reviewerId = req.user!.userId;
  review.status = "in_progress";
  await reviewRepo().save(review);

  res.json({ id: review.id, status: review.status });
}

export async function approveReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await reviewRepo().findOne({
    where: { id: req.params.id },
    relations: ["skill"],
  });

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  if (review.reviewerId !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "Only the assigned reviewer can approve" });
    return;
  }

  if (review.status !== "in_progress") {
    res.status(400).json({ error: "Review must be in progress to approve" });
    return;
  }

  review.status = "approved";
  review.feedback = req.body.feedback || null;
  review.testResults = req.body.testResults || null;
  await reviewRepo().save(review);

  const skill = await skillRepo().findOne({ where: { id: review.skillId } });
  if (skill) {
    skill.status = "published";
    skill.publishedVersionId = review.versionId;
    await skillRepo().save(skill);
  }

  res.json({ id: review.id, status: review.status, skillStatus: "published" });
}

export async function rejectReview(req: AuthRequest, res: Response): Promise<void> {
  const { feedback } = req.body;
  if (!feedback) {
    res.status(400).json({ error: "Feedback is required when rejecting" });
    return;
  }

  const review = await reviewRepo().findOne({
    where: { id: req.params.id },
    relations: ["skill"],
  });

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  if (review.reviewerId !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "Only the assigned reviewer can reject" });
    return;
  }

  review.status = "rejected";
  review.feedback = feedback;
  await reviewRepo().save(review);

  const skill = await skillRepo().findOne({ where: { id: review.skillId } });
  if (skill) {
    skill.status = "draft";
    await skillRepo().save(skill);
  }

  res.json({ id: review.id, status: review.status });
}

export async function requestChanges(req: AuthRequest, res: Response): Promise<void> {
  const { feedback } = req.body;
  if (!feedback) {
    res.status(400).json({ error: "Feedback is required when requesting changes" });
    return;
  }

  const review = await reviewRepo().findOne({
    where: { id: req.params.id },
    relations: ["skill"],
  });

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  if (review.reviewerId !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "Only the assigned reviewer can request changes" });
    return;
  }

  review.status = "changes_requested";
  review.feedback = feedback;
  await reviewRepo().save(review);

  const skill = await skillRepo().findOne({ where: { id: review.skillId } });
  if (skill) {
    skill.status = "changes_requested";
    await skillRepo().save(skill);
  }

  res.json({ id: review.id, status: review.status });
}
