import type { ValidationIssue } from "../hooks/useSkillValidation";

interface ValidationPanelProps {
  issues: ValidationIssue[];
  errorCount: number;
  warningCount: number;
  infoCount: number;
  onFixIssue?: (issue: ValidationIssue) => void;
  onFixAll?: () => void;
}

const SEVERITY_STYLES = {
  error: { dot: "bg-red-500", text: "text-red-700", bg: "bg-red-50", border: "border-red-200", fixBtn: "border-red-300 text-red-700 hover:bg-red-100" },
  warning: { dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", fixBtn: "border-amber-300 text-amber-700 hover:bg-amber-100" },
  info: { dot: "bg-blue-400", text: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", fixBtn: "border-blue-300 text-blue-700 hover:bg-blue-100" },
};

export default function ValidationPanel({ issues, errorCount, warningCount, infoCount, onFixIssue, onFixAll }: ValidationPanelProps) {
  const hasIssues = issues.length > 0;
  const allClear = errorCount === 0 && warningCount === 0;
  const fixableCount = issues.filter((i) => i.severity !== "info").length;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Validation</h3>
          <p className="text-xs text-gray-500">Real-time skill checks</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          {errorCount > 0 && (
            <span className="flex items-center gap-1 text-red-600">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {errorCount}
            </span>
          )}
          {warningCount > 0 && (
            <span className="flex items-center gap-1 text-amber-600">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {warningCount}
            </span>
          )}
          {infoCount > 0 && (
            <span className="flex items-center gap-1 text-blue-500">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              {infoCount}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-gray-50">
        {!hasIssues ? (
          <div className="flex items-center justify-center h-full px-4">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </div>
              <p className="text-sm font-medium text-emerald-700">All checks passed</p>
              <p className="mt-1 text-xs text-gray-400">No issues detected</p>
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {allClear && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700 font-medium">
                No errors — ready to save
              </div>
            )}

            {fixableCount > 1 && onFixAll && (
              <button
                onClick={onFixAll}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-purple-300 bg-purple-50 px-3 py-2 text-xs font-medium text-purple-700 hover:bg-purple-100 transition-colors"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                </svg>
                Fix all {fixableCount} issues with AI
              </button>
            )}

            {issues.map((issue, i) => {
              const style = SEVERITY_STYLES[issue.severity];
              return (
                <div key={i} className={`rounded-lg border ${style.border} ${style.bg} px-3 py-2.5`}>
                  <div className="flex items-start gap-2">
                    <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${style.dot}`} />
                    <div className="min-w-0 flex-1">
                      <span className={`text-[10px] font-semibold uppercase tracking-wider ${style.text}`}>
                        {issue.category}
                      </span>
                      <p className={`text-xs leading-relaxed ${style.text} mt-0.5`}>
                        {issue.message}
                      </p>
                      {onFixIssue && issue.severity !== "info" && (
                        <button
                          onClick={() => onFixIssue(issue)}
                          className={`mt-1.5 inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium transition-colors ${style.fixBtn}`}
                        >
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                          </svg>
                          Fix with AI
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
