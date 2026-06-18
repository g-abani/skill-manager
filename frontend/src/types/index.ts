export type UserRole = "author" | "reviewer" | "admin";
export type SkillStatus = "draft" | "in_review" | "changes_requested" | "published" | "archived";
export type ReviewStatus = "pending" | "in_progress" | "approved" | "rejected" | "changes_requested";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface SkillSummary {
  id: string;
  name: string;
  slug: string;
  status: SkillStatus;
  currentVersionId: string | null;
  publishedVersionId: string | null;
  createdBy: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export interface SkillVersion {
  id: string;
  versionNumber: number;
  content: string;
  frontmatterName: string;
  frontmatterDescription: string;
  changeSummary: string | null;
  createdBy?: { id: string; name: string };
  createdAt: string;
}

export interface SkillDetail extends SkillSummary {
  currentVersion: SkillVersion | null;
}

export interface VersionSummary {
  id: string;
  versionNumber: number;
  frontmatterName: string;
  changeSummary: string | null;
  createdBy: { id: string; name: string };
  createdAt: string;
}

export interface ReviewSummary {
  id: string;
  status: ReviewStatus;
  feedback: string | null;
  skill: { id: string; name: string; slug: string; status: SkillStatus };
  version: { id: string; versionNumber: number; frontmatterName: string };
  reviewer: { id: string; name: string; email: string } | null;
  requestedBy: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDetail extends ReviewSummary {
  testResults: string | null;
  version: ReviewSummary["version"] & {
    content: string;
    frontmatterDescription: string;
  };
}
