import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SkillBadge } from "../components/StatusBadge";
import VersionHistory from "../components/VersionHistory";
import type { SkillDetail } from "../types";

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [skill, setSkill] = useState<SkillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!id) return;
    api.skills
      .get(id)
      .then(setSkill)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async () => {
    if (!id) return;
    setSubmitting(true);
    setError("");
    try {
      await api.skills.submit(id);
      setSuccess("Submitted for review");
      const updated = await api.skills.get(id);
      setSkill(updated);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!skill) {
    return <p className="text-sm text-red-600">{error || "Skill not found"}</p>;
  }

  const isOwner = user?.id === skill.createdBy.id || user?.role === "admin";
  const canEdit = isOwner && skill.status !== "in_review";
  const canSubmit = isOwner && (skill.status === "draft" || skill.status === "changes_requested");

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 overflow-auto h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">{skill.name}</h1>
            <SkillBadge status={skill.status} />
          </div>
          <p className="text-sm text-gray-500">
            Created by {skill.createdBy.name} on {new Date(skill.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Link to={`/skills/${skill.id}/edit`} className="btn-secondary">
              Edit
            </Link>
          )}
          {canSubmit && (
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
              {submitting ? "Submitting..." : "Submit for Review"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-4 gap-6">
        {/* Content */}
        <div className="col-span-3 card overflow-hidden">
          <div className="border-b border-gray-200 px-5 py-4">
            <h2 className="text-base font-semibold text-gray-900">
              Current Version
              {skill.currentVersion && (
                <span className="ml-2 text-sm font-normal text-gray-400">
                  v{skill.currentVersion.versionNumber}
                </span>
              )}
            </h2>
          </div>
          <div className="p-5">
            {skill.currentVersion ? (
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono bg-gray-50 rounded-lg p-4 border border-gray-100 overflow-auto max-h-[600px]">
                {skill.currentVersion.content}
              </pre>
            ) : (
              <p className="text-sm text-gray-400">No content yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <div className="border-b border-gray-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-gray-900">Details</h3>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div>
                <span className="text-gray-500">Slug:</span>
                <span className="ml-2 text-gray-900 font-mono text-xs">{skill.slug}</span>
              </div>
              <div>
                <span className="text-gray-500">Author:</span>
                <span className="ml-2 text-gray-900">{skill.createdBy.name}</span>
              </div>
              <div>
                <span className="text-gray-500">Updated:</span>
                <span className="ml-2 text-gray-900">{new Date(skill.updatedAt).toLocaleString()}</span>
              </div>
              {skill.publishedVersionId && (
                <div>
                  <span className="text-gray-500">Published:</span>
                  <span className="ml-2 text-emerald-600 font-medium">Yes</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="border-b border-gray-200 px-4 py-3">
              <h3 className="text-sm font-semibold text-gray-900">Version History</h3>
            </div>
            <div className="p-2">
              <VersionHistory
                skillId={skill.id}
                currentVersionId={skill.currentVersionId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
