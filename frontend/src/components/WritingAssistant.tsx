import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { createAssistStream } from "../api/client";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface WritingAssistantProps {
  currentContent: string;
  onClose?: () => void;
  onInsert?: (text: string) => void;
  initialPrompt?: string;
}

const QUICK_PROMPTS = [
  { label: "Review my skill", prompt: "Review my current skill draft. Identify structural issues, missing sections, and areas for improvement. Be specific." },
  { label: "Write Guardrails", prompt: "Write a Guardrails section for this skill based on the golden skill patterns. Include specific do's and don'ts relevant to this skill's domain." },
  { label: "Improve description", prompt: "Rewrite the frontmatter description to be more specific about trigger phrases and user intents, matching the style of the golden reference skills." },
  { label: "Add button prompts", prompt: "Identify places in this skill where button prompts should be used instead of open-ended questions. Write the JSON button prompt blocks." },
  { label: "Suggest test cases", prompt: "Suggest 8-10 customer queries I should test this skill with, including: 3 happy-path queries, 3 edge cases, and 2-3 out-of-scope queries the skill should handle gracefully." },
  { label: "Write escalation section", prompt: "Write an Escalation section for this skill. When should the agent move to assisted support? What specific conditions trigger escalation?" },
];

export default function WritingAssistant({ currentContent, onClose, onInsert, initialPrompt }: WritingAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const initialPromptSent = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (initialPrompt && !initialPromptSent.current && !streaming) {
      initialPromptSent.current = true;
      sendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  const sendMessage = useCallback((msg: string) => {
    if (!msg.trim() || streaming) return;

    setMessages((prev) => [...prev, { role: "user", content: msg.trim() }]);
    setInput("");
    setStreaming(true);

    let assistantContent = "";
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    controllerRef.current = createAssistStream(
      msg.trim(),
      currentContent,
      threadId,
      (token) => {
        assistantContent += token;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantContent };
          return updated;
        });
      },
      (data) => {
        setThreadId(data.threadId);
        setStreaming(false);
      },
      (err) => {
        assistantContent += `\n\n*Error: ${err}*`;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantContent };
          return updated;
        });
        setStreaming(false);
      }
    );
  }, [streaming, currentContent, threadId]);

  const handleSend = useCallback(() => {
    sendMessage(input);
  }, [input, sendMessage]);

  const reset = () => {
    controllerRef.current?.abort();
    setMessages([]);
    setThreadId(undefined);
    setStreaming(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Writing Assistant</h3>
          <p className="text-xs text-gray-500">AI-powered help based on golden skills</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="btn-secondary text-xs !px-2.5 !py-1.5">Reset</button>
          {onClose && (
            <button onClick={onClose} className="btn-secondary text-xs !px-2.5 !py-1.5">Close</button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto bg-gray-50">
        {messages.length === 0 ? (
          <div className="p-4 space-y-4">
            <div className="text-center py-4">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-700">AI Writing Assistant</p>
              <p className="mt-1 text-xs text-gray-400 leading-relaxed max-w-[240px] mx-auto">
                Trained on production-quality golden skills. Ask for help writing, reviewing, or improving your skill.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-1">Quick actions</p>
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp.label}
                  onClick={() => sendMessage(qp.prompt)}
                  className="w-full text-left rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700 transition-colors"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i}>
                {msg.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl bg-purple-600 px-4 py-2.5 text-sm text-white">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                      AI
                    </div>
                    <div className="max-w-[85%] rounded-xl bg-white border border-gray-200 px-4 py-2.5 text-sm shadow-sm">
                      {msg.content ? (
                        <>
                          <div className="prose prose-sm max-w-none prose-p:my-1 prose-li:my-0.5 prose-headings:mt-2 prose-headings:mb-1 prose-a:text-purple-600 prose-code:text-purple-700 prose-code:bg-purple-50 prose-pre:bg-gray-900 prose-pre:text-gray-100">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                          {!streaming && (
                            <div className="mt-2 flex gap-1.5 border-t border-gray-100 pt-2">
                              <button
                                onClick={() => copyToClipboard(msg.content)}
                                className="rounded border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-500 hover:bg-gray-50"
                              >
                                Copy
                              </button>
                              {onInsert && (
                                <button
                                  onClick={() => onInsert(msg.content)}
                                  className="rounded border border-purple-200 bg-purple-50 px-2 py-1 text-[10px] font-medium text-purple-600 hover:bg-purple-100"
                                >
                                  Insert into editor
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      ) : streaming && i === messages.length - 1 ? (
                        <span className="inline-flex gap-1">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: "0ms" }} />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: "150ms" }} />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: "300ms" }} />
                        </span>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask for help writing your skill..."
            className="input flex-1"
            disabled={streaming}
          />
          <button onClick={handleSend} disabled={streaming || !input.trim()} className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 transition-colors">
            {streaming ? (
              <span className="inline-flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "0ms" }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "150ms" }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "300ms" }} />
              </span>
            ) : "Ask"}
          </button>
        </div>
      </div>
    </div>
  );
}
