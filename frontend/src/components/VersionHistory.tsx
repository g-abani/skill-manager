import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { VersionSummary } from "../types";

interface VersionHistoryProps {
  skillId: string;
  currentVersionId?: string | null;
  onSelectVersion?: (versionId: string) => void;
}

export default function VersionHistory({ skillId, currentVersionId, onSelectVersion }: VersionHistoryProps) {
  const [versions, setVersions] = useState<VersionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.skills
      .versions(skillId)
      .then(setVersions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [skillId]);

  if (loading) return <p className="text-sm text-gray-400 p-4">Loading versions...</p>;
  if (versions.length === 0) return <p className="text-sm text-gray-400 p-4">No versions yet</p>;

  return (
    <div className="space-y-1">
      {versions.map((v) => (
        <button
          key={v.id}
          onClick={() => onSelectVersion?.(v.id)}
          className={`w-full text-left rounded-lg px-3 py-2.5 transition-colors ${
            v.id === currentVersionId
              ? "bg-brand-50 border border-brand-200"
              : "hover:bg-gray-50 border border-transparent"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-900">v{v.versionNumber}</span>
            <span className="text-xs text-gray-400">
              {new Date(v.createdAt).toLocaleDateString()}
            </span>
          </div>
          {v.changeSummary && (
            <p className="mt-0.5 text-xs text-gray-500 truncate">{v.changeSummary}</p>
          )}
          <p className="text-xs text-gray-400">{v.createdBy.name}</p>
        </button>
      ))}
    </div>
  );
}
