import { useState, useEffect, useRef } from "react";

export type Severity = "error" | "warning" | "info";

export interface ValidationIssue {
  severity: Severity;
  category: string;
  message: string;
  line?: number;
}

function validateFrontmatter(content: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!content.trim()) {
    issues.push({ severity: "error", category: "Frontmatter", message: "Skill content is empty" });
    return issues;
  }

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    issues.push({ severity: "error", category: "Frontmatter", message: "Missing YAML frontmatter block (must start and end with ---)" });
    return issues;
  }

  const fm = fmMatch[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  if (!nameMatch || !nameMatch[1].trim()) {
    issues.push({ severity: "error", category: "Frontmatter", message: "'name' field is missing or empty" });
  } else {
    const name = nameMatch[1].trim();
    if (/[A-Z]/.test(name) || /\s/.test(name)) {
      issues.push({ severity: "warning", category: "Frontmatter", message: "Skill name should be lowercase with hyphens (e.g. 'cancel-trial-or-subscription')" });
    }
  }

  const descMatch = fm.match(/^description:\s*>?\s*\n?((?:[ \t]+.+\n?)+|.+)/m);
  if (!descMatch) {
    issues.push({ severity: "error", category: "Frontmatter", message: "'description' field is missing" });
  } else {
    const raw = descMatch[1].split("\n").map((l) => l.trim()).filter(Boolean).join(" ");
    if (!raw) {
      issues.push({ severity: "error", category: "Frontmatter", message: "'description' field is empty" });
    } else if (raw.length < 30) {
      issues.push({ severity: "warning", category: "Frontmatter", message: "Description is very short — include trigger phrases and user intents for better semantic matching" });
    }
  }

  return issues;
}

function validateBody(content: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const fmMatch = content.match(/^---\r?\n[\s\S]*?\r?\n---/);
  const body = fmMatch ? content.slice(fmMatch[0].length).trim() : content.trim();

  if (!body) {
    issues.push({ severity: "error", category: "Body", message: "Skill body is empty — add instructions after the frontmatter" });
    return issues;
  }

  const headings = body.match(/^##\s+.+$/gm) || [];
  const headingTexts = headings.map((h) => h.replace(/^##\s+/, "").toLowerCase());

  const recommended = [
    { pattern: /role\s+of\s+this\s+skill/i, label: "Role of this skill" },
    { pattern: /guardrails?/i, label: "Guardrails" },
  ];

  for (const rec of recommended) {
    if (!headingTexts.some((h) => rec.pattern.test(h))) {
      issues.push({ severity: "warning", category: "Structure", message: `Missing recommended section: "${rec.label}"` });
    }
  }

  if (!headingTexts.some((h) => /button\s*prompt/i.test(h))) {
    issues.push({ severity: "info", category: "Structure", message: "Consider adding a 'Button prompt format' section if the skill uses structured prompts" });
  }

  return issues;
}

function validateButtonPrompts(content: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const jsonBlockPattern = /```json\s*\n([\s\S]*?)\n```/g;
  let match: RegExpExecArray | null;
  let blockIndex = 0;

  while ((match = jsonBlockPattern.exec(content)) !== null) {
    blockIndex++;
    const raw = match[1].trim();
    if (!raw) continue;

    try {
      const obj = JSON.parse(raw);
      if (obj.buttons) {
        if (!obj.prompt) {
          issues.push({ severity: "error", category: "Button Prompt", message: `JSON block #${blockIndex}: missing 'prompt' field` });
        }
        if (!obj.context) {
          issues.push({ severity: "warning", category: "Button Prompt", message: `JSON block #${blockIndex}: missing 'context' field (recommended)` });
        }
        if (!Array.isArray(obj.buttons) || obj.buttons.length === 0) {
          issues.push({ severity: "error", category: "Button Prompt", message: `JSON block #${blockIndex}: 'buttons' must be a non-empty array` });
        } else {
          if (obj.buttons.length > 5) {
            issues.push({ severity: "warning", category: "Button Prompt", message: `JSON block #${blockIndex}: more than 5 buttons (skill convention limits to 5)` });
          }
          for (let i = 0; i < obj.buttons.length; i++) {
            const btn = obj.buttons[i];
            if (!btn.label) issues.push({ severity: "error", category: "Button Prompt", message: `JSON block #${blockIndex}, button ${i + 1}: missing 'label'` });
            if (!btn.value) issues.push({ severity: "error", category: "Button Prompt", message: `JSON block #${blockIndex}, button ${i + 1}: missing 'value'` });
          }
        }
      }
    } catch {
      issues.push({ severity: "error", category: "JSON Syntax", message: `JSON block #${blockIndex}: invalid JSON syntax` });
    }
  }

  return issues;
}

function validateCrossReferences(content: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---/, "");

  const sectionRefs = body.match(/§[A-Z]/g) || [];
  const uniqueRefs = [...new Set(sectionRefs)];

  for (const ref of uniqueRefs) {
    const letter = ref.slice(1);
    const sectionPattern = new RegExp(`^###\\s+${ref}\\s+`, "m");
    const altPattern = new RegExp(`^###\\s+§${letter}\\s`, "m");
    if (!sectionPattern.test(body) && !altPattern.test(body)) {
      issues.push({ severity: "warning", category: "Cross-Reference", message: `Referenced section "${ref}" not found as a ### heading in the body` });
    }
  }

  const refFilePattern = /`references\/[\w-]+\.md`/g;
  const refFiles = body.match(refFilePattern) || [];
  if (refFiles.length > 0) {
    issues.push({ severity: "info", category: "References", message: `Skill references ${refFiles.length} external file(s) — ensure they exist in the references/ directory` });
  }

  return issues;
}

function validateMarkdown(content: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const lines = content.split("\n");

  let inCodeFence = false;
  let fenceLang = "";
  let fenceStartLine = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trimStart().startsWith("```")) {
      if (!inCodeFence) {
        inCodeFence = true;
        fenceLang = line.trimStart().slice(3).trim();
        fenceStartLine = i + 1;
      } else {
        inCodeFence = false;
      }
    }
  }

  if (inCodeFence) {
    issues.push({ severity: "error", category: "Markdown", message: `Unclosed code fence starting at line ${fenceStartLine}${fenceLang ? ` (${fenceLang})` : ""}` });
  }

  return issues;
}

export function validateSkill(content: string): ValidationIssue[] {
  return [
    ...validateFrontmatter(content),
    ...validateBody(content),
    ...validateButtonPrompts(content),
    ...validateCrossReferences(content),
    ...validateMarkdown(content),
  ];
}

export function useSkillValidation(content: string, debounceMs = 500) {
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIssues(validateSkill(content));
    }, debounceMs);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [content, debounceMs]);

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const infoCount = issues.filter((i) => i.severity === "info").length;

  return { issues, errorCount, warningCount, infoCount };
}
