import type { SkillStatus, ReviewStatus } from "../types";

const SKILL_STYLES: Record<SkillStatus, string> = {
  draft: "badge-draft",
  in_review: "badge-in-review",
  changes_requested: "badge-changes-requested",
  published: "badge-published",
  archived: "badge-archived",
};

const REVIEW_STYLES: Record<ReviewStatus, string> = {
  pending: "badge-pending",
  in_progress: "badge-in-progress",
  approved: "badge-approved",
  rejected: "badge-rejected",
  changes_requested: "badge-changes-requested",
};

const LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  changes_requested: "Changes Requested",
  published: "Published",
  archived: "Archived",
  pending: "Pending",
  in_progress: "In Progress",
  approved: "Approved",
  rejected: "Rejected",
};

export function SkillBadge({ status }: { status: SkillStatus }) {
  return <span className={SKILL_STYLES[status]}>{LABELS[status]}</span>;
}

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  return <span className={REVIEW_STYLES[status]}>{LABELS[status]}</span>;
}
