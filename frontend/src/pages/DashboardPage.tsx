import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SkillBadge } from "../components/StatusBadge";
import type { SkillSummary } from "../types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<SkillSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.skills
      .list()
      .then(setSkills)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: skills.length,
    draft: skills.filter((s) => s.status === "draft").length,
    inReview: skills.filter((s) => s.status === "in_review").length,
    published: skills.filter((s) => s.status === "published").length,
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 overflow-auto h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            {user?.role === "author"
              ? "Manage and track your skills"
              : "Overview of all skills in the system"}
          </p>
        </div>
        {(user?.role === "author" || user?.role === "admin") && (
          <Link to="/skills/new" className="btn-primary">
            Create Skill
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Skills", value: stats.total, color: "text-gray-900" },
          { label: "Drafts", value: stats.draft, color: "text-gray-600" },
          { label: "In Review", value: stats.inReview, color: "text-amber-600" },
          { label: "Published", value: stats.published, color: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="card px-5 py-4">
            <p className="text-sm font-medium text-gray-500">{s.label}</p>
            <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Skills Table */}
      <div className="card overflow-hidden">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">Skills</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          </div>
        ) : skills.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-gray-500">No skills yet</p>
            {(user?.role === "author" || user?.role === "admin") && (
              <Link to="/skills/new" className="mt-3 inline-block text-sm font-medium text-brand-600 hover:text-brand-700">
                Create your first skill
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Author</th>
                <th className="px-5 py-3">Last Updated</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {skills.map((skill) => (
                <tr key={skill.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <Link to={`/skills/${skill.id}`} className="text-sm font-medium text-gray-900 hover:text-brand-600">
                      {skill.name}
                    </Link>
                    <p className="text-xs text-gray-400">{skill.slug}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <SkillBadge status={skill.status} />
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{skill.createdBy.name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">
                    {new Date(skill.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link to={`/skills/${skill.id}`} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
