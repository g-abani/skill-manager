import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import SkillEditor from "../components/SkillEditor";
import TestChat from "../components/TestChat";
import ValidationPanel from "../components/ValidationPanel";
import WritingAssistant from "../components/WritingAssistant";
import { useSkillValidation } from "../hooks/useSkillValidation";

const TEMPLATE = `---
name: my-new-skill
description: >
  Describe when this skill should be used. Be specific about trigger phrases
  and user intents this skill covers.
---

# My New Skill

## Role of this skill

You are a customer-facing Help Agent. Your job is to...

---

## Button prompt format

Whenever you need information from the user, present options as structured button prompts using
this JSON format:

\`\`\`json
{
  "context": "One sentence explaining why you're asking.",
  "prompt": "Question text shown above the buttons.",
  "buttons": [
    { "label": "Option A", "value": "option_a" },
    { "label": "Option B", "value": "option_b" }
  ]
}
\`\`\`

---

## Step 1: Gather context

...

---

## Step 2: Deliver guidance

...

---

## Guardrails

- Never...
- Always...
`;

type RightPanel = "none" | "test" | "assist" | "validation";

export default function SkillEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState(TEMPLATE);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rightPanel, setRightPanel] = useState<RightPanel>("none");
  const [changeSummary, setChangeSummary] = useState("");
  const [assistPrompt, setAssistPrompt] = useState<string | undefined>();
  const [assistKey, setAssistKey] = useState(0);
  const contentRef = useRef(content);
  contentRef.current = content;

  const { issues, errorCount, warningCount, infoCount } = useSkillValidation(content);

  useEffect(() => {
    if (!id) return;
    api.skills
      .get(id)
      .then((skill) => {
        if (skill.currentVersion) {
          setContent(skill.currentVersion.content);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      if (id) {
        const result = await api.skills.update(id, contentRef.current, changeSummary || undefined);
        setSuccess(`Saved as version ${result.versionNumber}`);
      } else {
        const result = await api.skills.create(contentRef.current, changeSummary || undefined);
        setSuccess("Skill created successfully");
        navigate(`/skills/${result.id}/edit`, { replace: true });
      }
      setChangeSummary("");
    } catch (err: any) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const togglePanel = (panel: RightPanel) => {
    setRightPanel((prev) => (prev === panel ? "none" : panel));
  };

  const openAssistWithPrompt = (prompt: string) => {
    setAssistPrompt(prompt);
    setAssistKey((k) => k + 1);
    setRightPanel("assist");
  };

  const handleFixIssue = (issue: import("../hooks/useSkillValidation").ValidationIssue) => {
    const prompt = `Fix this validation issue in my skill:\n\n**Category:** ${issue.category}\n**Issue:** ${issue.message}\n\nProvide the corrected content I should use. Show me exactly what to change — quote the problematic section and give me the replacement.`;
    openAssistWithPrompt(prompt);
  };

  const handleFixAll = () => {
    const fixable = issues.filter((i) => i.severity !== "info");
    const issueList = fixable.map((i, idx) => `${idx + 1}. [${i.category}] ${i.message}`).join("\n");
    const prompt = `Fix all of these validation issues in my skill:\n\n${issueList}\n\nFor each issue, show me exactly what to change — quote the problematic section and provide the corrected replacement. If a section needs to be added, write the full section content.`;
    openAssistWithPrompt(prompt);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">
          {id ? "Edit Skill" : "Create New Skill"}
        </h1>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="Change summary (optional)"
            className="input w-56"
          />
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? "Saving..." : "Save"}
          </button>

          <div className="w-px h-6 bg-gray-200 mx-1" />

          <button
            onClick={() => togglePanel("validation")}
            className={`btn text-xs !px-3 !py-1.5 ${rightPanel === "validation" ? "bg-gray-900 text-white" : "btn-secondary"}`}
            title="Validation"
          >
            {errorCount > 0 ? (
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {errorCount}
              </span>
            ) : warningCount > 0 ? (
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {warningCount}
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Valid
              </span>
            )}
          </button>

          <button
            onClick={() => togglePanel("assist")}
            className={`btn text-xs !px-3 !py-1.5 ${rightPanel === "assist" ? "bg-purple-600 text-white hover:bg-purple-700" : "btn-secondary"}`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
            </svg>
            Assist
          </button>

          <button
            onClick={() => togglePanel("test")}
            className={`btn text-xs !px-3 !py-1.5 ${rightPanel === "test" ? "bg-brand-600 text-white hover:bg-brand-700" : "btn-secondary"}`}
          >
            Test
          </button>
        </div>
      </div>

      {/* Notifications */}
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
        <div className="flex-1 overflow-auto p-6">
          <SkillEditor initialContent={content} onChange={(c) => setContent(c)} />
        </div>

        {rightPanel !== "none" && (
          <div className="w-[480px] border-l border-gray-200 flex-shrink-0">
            {rightPanel === "test" && (
              <TestChat skillContent={contentRef.current} onClose={() => setRightPanel("none")} />
            )}
            {rightPanel === "validation" && (
              <ValidationPanel
                issues={issues}
                errorCount={errorCount}
                warningCount={warningCount}
                infoCount={infoCount}
                onFixIssue={handleFixIssue}
                onFixAll={handleFixAll}
              />
            )}
            {rightPanel === "assist" && (
              <WritingAssistant
                key={assistKey}
                currentContent={contentRef.current}
                onClose={() => setRightPanel("none")}
                initialPrompt={assistPrompt}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
