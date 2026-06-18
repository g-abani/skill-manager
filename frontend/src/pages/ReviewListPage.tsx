import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ReviewBadge } from "../components/StatusBadge";
import type { ReviewSummary } from "../types";

export default function ReviewListPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.reviews
      .list()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 overflow-auto h-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <p className="mt-1 text-sm text-gray-500">
          {user?.role === "reviewer"
            ? "Skills awaiting your review or assigned to you"
            : user?.role === "author"
            ? "Track the review status of your submitted skills"
            : "All reviews across the system"}
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-gray-500">No reviews found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3">Skill</th>
                <th className="px-5 py-3">Version</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Reviewer</th>
                <th className="px-5 py-3">Submitted By</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reviews.map((review) => (
                <tr key={review.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-medium text-gray-900">{review.skill.name}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">
                    v{review.version.versionNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <ReviewBadge status={review.status} />
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">
                    {review.reviewer?.name || (
                      <span className="text-gray-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{review.requestedBy.name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={`/reviews/${review.id}`}
                      className="text-sm text-brand-600 hover:text-brand-700 font-medium"
                    >
                      {user?.role === "reviewer" || user?.role === "admin" ? "Review" : "View"}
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
