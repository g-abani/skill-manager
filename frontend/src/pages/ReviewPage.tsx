import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ReviewBadge, SkillBadge } from "../components/StatusBadge";
import TestChat from "../components/TestChat";
import type { ReviewDetail } from "../types";

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [review, setReview] = useState<ReviewDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [acting, setActing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showTest, setShowTest] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.reviews
      .get(id)
      .then((r) => {
        setReview(r);
        if (r.feedback) setFeedback(r.feedback);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const isReviewer = user?.role === "reviewer" || user?.role === "admin";
  const canAct = isReviewer && review?.status === "in_progress";
  const canAssign = isReviewer && review?.status === "pending";

  const handleAssign = async () => {
    if (!id) return;
    setActing(true);
    try {
      await api.reviews.assign(id);
      const updated = await api.reviews.get(id);
      setReview(updated);
      setSuccess("Review assigned to you");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActing(false);
    }
  };

  const handleAction = async (action: "approve" | "reject" | "request-changes") => {
    if (!id) return;
    setActing(true);
    setError("");
    try {
      if (action === "approve") {
        await api.reviews.approve(id, feedback || undefined);
      } else if (action === "reject") {
        if (!feedback.trim()) { setError("Feedback is required"); setActing(false); return; }
        await api.reviews.reject(id, feedback);
      } else {
        if (!feedback.trim()) { setError("Feedback is required"); setActing(false); return; }
        await api.reviews.requestChanges(id, feedback);
      }
      setSuccess(`Review ${action === "approve" ? "approved" : action === "reject" ? "rejected" : "changes requested"} successfully`);
      const updated = await api.reviews.get(id);
      setReview(updated);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!review) {
    return <p className="text-sm text-red-600">{error || "Review not found"}</p>;
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-gray-900">Review: {review.skill.name}</h1>
            <ReviewBadge status={review.status} />
            <SkillBadge status={review.skill.status} />
          </div>
          <p className="mt-0.5 text-sm text-gray-500">
            Version {review.version.versionNumber} — submitted by {review.requestedBy.name}
          </p>
        </div>
        <div className="flex gap-2">
          {canAssign && (
            <button onClick={handleAssign} disabled={acting} className="btn-primary">
              {acting ? "Assigning..." : "Assign to Me"}
            </button>
          )}
          <button
            onClick={() => setShowTest(!showTest)}
            className={showTest ? "btn-primary" : "btn-secondary"}
          >
            {showTest ? "Hide Test" : "Test Skill"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mx-6 mt-3 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Skill content + actions */}
        <div className="flex-1 overflow-auto p-6">
          <div className="card overflow-hidden mb-6">
            <div className="border-b border-gray-200 px-5 py-4">
              <h2 className="text-base font-semibold text-gray-900">Skill Content</h2>
            </div>
            <div className="p-5">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono bg-gray-50 rounded-lg p-4 border border-gray-100 overflow-auto max-h-[400px]">
                {review.version.content}
              </pre>
            </div>
          </div>

          {/* Feedback / Actions */}
          <div className="card overflow-hidden">
            <div className="border-b border-gray-200 px-5 py-4">
              <h2 className="text-base font-semibold text-gray-900">Review Feedback</h2>
            </div>
            <div className="p-5">
              {canAct ? (
                <>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Add your feedback (required for reject/request changes)..."
                    className="input min-h-[120px] resize-y mb-4"
                    rows={4}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction("approve")}
                      disabled={acting}
                      className="btn-success"
                    >
                      Approve & Publish
                    </button>
                    <button
                      onClick={() => handleAction("request-changes")}
                      disabled={acting}
                      className="btn-warning"
                    >
                      Request Changes
                    </button>
                    <button
                      onClick={() => handleAction("reject")}
                      disabled={acting}
                      className="btn-danger"
                    >
                      Reject
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-gray-600">
                  {review.feedback ? (
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Reviewer feedback:</p>
                      <p className="whitespace-pre-wrap bg-gray-50 rounded-lg p-3 border border-gray-100">
                        {review.feedback}
                      </p>
                    </div>
                  ) : review.status === "pending" ? (
                    <p className="text-gray-400 italic">Waiting for a reviewer to pick this up...</p>
                  ) : (
                    <p className="text-gray-400 italic">No feedback yet</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Test panel */}
        {showTest && (
          <div className="w-[480px] border-l border-gray-200 flex-shrink-0">
            <TestChat skillContent={review.version.content} onClose={() => setShowTest(false)} />
          </div>
        )}
      </div>
    </div>
  );
}
