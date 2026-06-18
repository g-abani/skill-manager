import type { ParsedFrontmatter } from "../types/index.js";

export function parseSkillContent(content: string): ParsedFrontmatter | null {
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return null;

  const fm = fmMatch[1];
  const body = content.slice(fmMatch[0].length).trim();

  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const name = nameMatch?.[1].trim() ?? "";

  const descMatch = fm.match(/^description:\s*>?\s*\n?((?:[ \t]+.+\n?)+|.+)/m);
  const raw = descMatch?.[1] ?? "";
  const description = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join(" ");

  if (!name || !description) return null;
  return { name, description, body };
}

export function validateSkillContent(content: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!content.trim()) {
    errors.push("Content is empty");
    return { valid: false, errors };
  }

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push("Missing YAML frontmatter (must start with --- and end with ---)");
    return { valid: false, errors };
  }

  const parsed = parseSkillContent(content);
  if (!parsed) {
    errors.push("Could not parse frontmatter");
    return { valid: false, errors };
  }

  if (!parsed.name) errors.push("Frontmatter is missing 'name' field");
  if (!parsed.description) errors.push("Frontmatter is missing 'description' field");
  if (!parsed.body) errors.push("Skill body (after frontmatter) is empty");

  return { valid: errors.length === 0, errors };
}
