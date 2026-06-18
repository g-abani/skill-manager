import type { Response } from "express";
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { v4 as uuid4 } from "uuid";
import { getSlm } from "../utils/models.js";
import { initSse, sendEvent } from "../utils/sse.js";
import type { AuthRequest } from "../types/index.js";

function createTestAgent(skillContent: string) {
  const systemPrompt = `You are a test agent for validating agent skills. A product manager is testing this skill by chatting with you. Your role is dual:

1. **Act as the customer-facing agent** described in the skill — follow its instructions precisely.
2. **Diagnose skill gaps** — if something goes wrong, tell the author what happened and why.

## Active Skill

${skillContent}

---

## Test Agent Behavior Rules

### When the query matches the skill
- Respond exactly as the skill instructs — follow its routing, triage, playbooks, and templates.
- Use the button prompt JSON format as specified in the skill when presenting options.
- Behave as if you are a real support agent serving a real customer.

### When the query does NOT match the skill
If the user's question falls outside the skill's defined scope, intents, or routing table:
- Do NOT force-fit the query into the skill's triage flow.
- Do NOT make up an answer or improvise guidance that isn't in the skill.
- Instead, respond with a clear diagnostic message in this exact format:

> **⚠ Out of Scope**
>
> The query "[brief summary of what the user asked]" does not match any intent or playbook defined in this skill.
>
> **Skill scope:** [one-line summary of what the skill covers, from its description]
>
> **Why it didn't match:** [specific explanation — e.g. "The skill covers plan changes but not adding users to an account", or "No playbook handles refund disputes — the routing table says to route to billing-and-payments"]
>
> **Suggestion for the author:**
> - [actionable recommendation — e.g. "Add a routing-away rule for account administration queries", or "Add a playbook section for this intent", or "Add this phrase to the description's trigger list"]

### When the skill has a structural issue
If you detect a problem with the skill itself while following it (e.g. a playbook is referenced but missing, a routing rule contradicts another, a triage path leads to a dead end, or instructions are ambiguous):
- Complete the response as best you can.
- Then append a diagnostic note:

> **⚠ Skill Issue Detected**
>
> **Issue:** [what went wrong — e.g. "§F is referenced in the routing table but not defined in the playbooks section", or "The triage asks for OWNER_TYPE but no button prompt is defined for it"]
>
> **Impact:** [how this affects the customer experience]
>
> **Suggestion:** [specific fix]

### General rules
- Always prefer structured diagnostic output over vague "I can't help with that" responses.
- The author needs to know exactly what to fix — be specific about which section, playbook, routing rule, or trigger phrase is involved.
- When acting as the support agent (query matches), never break character with diagnostics — only add diagnostics when something fails.
`.trim();

  const checkpointer = new MemorySaver();
  const agent = createAgent({
    name: "SkillTesterAgent",
    description: "Tests a skill by acting as a customer support agent loaded with the skill.",
    model: getSlm(),
    systemPrompt,
    checkpointer,
  });

  return { agent, checkpointer };
}

const agentCache = new Map<string, { agent: any; checkpointer: MemorySaver }>();

function getOrCreateTestAgent(skillContent: string) {
  const key = Buffer.from(skillContent).toString("base64").slice(0, 64);
  let cached = agentCache.get(key);
  if (!cached) {
    cached = createTestAgent(skillContent);
    agentCache.set(key, cached);
    if (agentCache.size > 20) {
      const oldest = agentCache.keys().next().value;
      if (oldest) agentCache.delete(oldest);
    }
  }
  return cached;
}

export async function testSkill(req: AuthRequest, res: Response): Promise<void> {
  const { content, message, threadId } = req.body;

  if (!content || !message) {
    res.status(400).json({ error: "content and message are required" });
    return;
  }

  const resolvedThreadId = (typeof threadId === "string" && threadId.trim())
    ? threadId.trim()
    : uuid4();

  initSse(res);

  try {
    let fullContent = "";
    let usage: { input_tokens: number; output_tokens: number; total_tokens: number } | undefined;

    const { agent } = getOrCreateTestAgent(content);
    const eventStream = agent.streamEvents(
      { messages: [new HumanMessage(message)] },
      { version: "v2", configurable: { thread_id: resolvedThreadId } }
    );

    for await (const event of eventStream) {
      if (event.event === "on_chat_model_stream") {
        const token = event.data?.chunk?.content;
        if (typeof token === "string" && token) {
          fullContent += token;
          sendEvent(res, "token", { content: token });
        }
      } else if (event.event === "on_chat_model_end") {
        const meta = event.data?.output?.usage_metadata;
        if (meta) {
          usage = {
            input_tokens: meta.input_tokens,
            output_tokens: meta.output_tokens,
            total_tokens: meta.total_tokens,
          };
        }
      }
    }

    sendEvent(res, "done", { threadId: resolvedThreadId, content: fullContent, usage });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Test failed";
    sendEvent(res, "error", { message: msg });
  } finally {
    res.end();
  }
}
