import type { Response } from "express";
import { readdirSync, readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { v4 as uuid4 } from "uuid";
import { getSlm } from "../utils/models.js";
import { initSse, sendEvent } from "../utils/sse.js";
import type { AuthRequest } from "../types/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const GOLDEN_SKILLS_DIR = join(__dirname, "../../golden-skills");

let goldenSkillsCache: string | undefined;

function loadGoldenSkills(): string {
  if (goldenSkillsCache) return goldenSkillsCache;

  const parts: string[] = [];

  const searchDirs = [
    GOLDEN_SKILLS_DIR,
    join(__dirname, "../../../golden-skills"),
  ];

  let skillsDir = "";
  for (const dir of searchDirs) {
    if (existsSync(dir)) { skillsDir = dir; break; }
  }

  if (!skillsDir) {
    goldenSkillsCache = "[No golden reference skills found]";
    return goldenSkillsCache;
  }

  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillFile = join(skillsDir, entry.name, "SKILL.md");
    if (!existsSync(skillFile)) continue;
    const content = readFileSync(skillFile, "utf-8");
    parts.push(`### Golden Skill: ${entry.name}\n\n${content}`);

    const refsDir = join(skillsDir, entry.name, "references");
    if (existsSync(refsDir)) {
      for (const ref of readdirSync(refsDir)) {
        if (!ref.endsWith(".md")) continue;
        const refContent = readFileSync(join(refsDir, ref), "utf-8");
        parts.push(`#### Reference: ${entry.name}/references/${ref}\n\n${refContent}`);
      }
    }
  }

  goldenSkillsCache = parts.join("\n\n---\n\n");
  return goldenSkillsCache;
}

function createAssistant() {
  const goldenSkills = loadGoldenSkills();

  const systemPrompt = `You are a Skill Writing Assistant — an expert at authoring agent skills.

You help product managers write, improve, and debug agent skills. You have access to a set of
golden reference skills that represent best practices. Use them as your primary stylistic and
structural guide.

## Your capabilities

1. **Write new sections** — given a topic or intent, draft a complete playbook, triage step,
   guardrail section, or button prompt set that matches the golden skill patterns.

2. **Improve existing content** — review the author's current draft and suggest specific
   improvements: missing guardrails, vague descriptions, incomplete routing tables, missing
   edge cases, or unclear triage flows.

3. **Fix structural issues** — identify missing sections (Role, Button prompt format,
   Guardrails, Common follow-ups, Escalation), malformed YAML frontmatter, or broken
   cross-references.

4. **Write descriptions** — generate trigger-phrase-rich descriptions for the frontmatter
   that maximize semantic matching accuracy.

5. **Suggest test scenarios** — recommend customer queries the author should test with,
   including edge cases and out-of-scope queries that the skill should handle gracefully.

## Golden reference skills

These are production-quality skills. Match their style, structure, and conventions:

${goldenSkills}

## Rules

- Always respond with concrete, copy-pasteable content — not abstract advice.
- When writing a section, include the markdown heading, the full content, and any JSON
  button prompts formatted exactly as the golden skills do.
- When suggesting improvements, quote the specific part that needs changing and provide
  the replacement.
- Match the tone and depth of the golden skills — they are detailed, precise, and
  customer-focused.
- Use the YAML frontmatter format: name (lowercase-hyphenated), description (block scalar
  with trigger phrases).
- Button prompts must include context, prompt, and buttons fields. Max 5 buttons.
- Never suggest generic advice like "add more detail" — be specific about what detail to add.
`.trim();

  return createAgent({
    name: "SkillWritingAssistant",
    description: "Helps authors write and improve agent skills.",
    model: getSlm(),
    systemPrompt,
    checkpointer: new MemorySaver(),
  });
}

let assistant: ReturnType<typeof createAssistant> | undefined;

function getAssistant() {
  if (!assistant) assistant = createAssistant();
  return assistant;
}

export async function assistSkillWriting(req: AuthRequest, res: Response): Promise<void> {
  const { prompt, currentContent, threadId } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "prompt is required" });
    return;
  }

  const resolvedThreadId = (typeof threadId === "string" && threadId.trim())
    ? threadId.trim()
    : uuid4();

  const userMessage = currentContent
    ? `## Author's Current Skill Draft\n\n\`\`\`markdown\n${currentContent}\n\`\`\`\n\n## Author's Request\n\n${prompt}`
    : prompt;

  initSse(res);

  try {
    let fullContent = "";

    const agent = getAssistant();
    const eventStream = agent.streamEvents(
      { messages: [new HumanMessage(userMessage)] },
      { version: "v2", configurable: { thread_id: resolvedThreadId } }
    );

    for await (const event of eventStream) {
      if (event.event === "on_chat_model_stream") {
        const token = event.data?.chunk?.content;
        if (typeof token === "string" && token) {
          fullContent += token;
          sendEvent(res, "token", { content: token });
        }
      }
    }

    sendEvent(res, "done", { threadId: resolvedThreadId, content: fullContent });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Assistant failed";
    sendEvent(res, "error", { message: msg });
  } finally {
    res.end();
  }
}
