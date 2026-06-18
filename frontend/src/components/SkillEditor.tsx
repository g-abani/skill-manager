import { useState, useEffect, useCallback } from "react";
import MDEditor from "@uiw/react-md-editor";

interface SkillEditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
}

function buildContent(name: string, description: string, body: string): string {
  const descLines = description
    .split("\n")
    .map((l) => `  ${l}`)
    .join("\n");

  return `---
name: ${name}
description: >
${descLines}
---

${body}`;
}

function parseFrontmatter(content: string): { name: string; description: string; body: string } {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { name: "", description: "", body: content };

  const fm = match[1];
  const body = content.slice(match[0].length).trim();

  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const name = nameMatch?.[1].trim() ?? "";

  const descMatch = fm.match(/^description:\s*>?\s*\n?((?:[ \t]+.+\n?)+|.+)/m);
  const raw = descMatch?.[1] ?? "";
  const description = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");

  return { name, description, body };
}

export default function SkillEditor({ initialContent = "", onChange }: SkillEditorProps) {
  const parsed = parseFrontmatter(initialContent);
  const [name, setName] = useState(parsed.name);
  const [description, setDescription] = useState(parsed.description);
  const [body, setBody] = useState(parsed.body);

  const emitChange = useCallback(() => {
    const content = buildContent(name, description, body);
    onChange?.(content);
  }, [name, description, body, onChange]);

  useEffect(() => {
    emitChange();
  }, [emitChange]);

  return (
    <div className="flex h-full gap-3">
      {/* Left: Frontmatter — compact */}
      <div className="w-52 flex-shrink-0 space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Skill Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. cancel-trial"
            className="input text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="When should this skill be used?"
            className="input min-h-[120px] resize-y text-xs"
            rows={5}
          />
          <p className="mt-1 text-[10px] text-gray-400">
            Used for semantic matching. Include trigger phrases.
          </p>
        </div>
      </div>

      {/* Right: Markdown editor */}
      <div className="flex-1 min-w-0" data-color-mode="light">
        <label className="block text-xs font-medium text-gray-600 mb-1">Skill Body (Markdown)</label>
        <MDEditor
          value={body}
          onChange={(val) => setBody(val || "")}
          height="100%"
          preview="edit"
          style={{ minHeight: "500px" }}
        />
      </div>
    </div>
  );
}
