import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { createTestStream } from "../api/client";

interface ButtonPrompt {
  context?: string;
  prompt: string;
  buttons: { label: string; value: string }[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface TestChatProps {
  skillContent: string;
  onClose?: () => void;
}

function extractSegments(text: string): { type: "text" | "buttons"; content: string; parsed?: ButtonPrompt }[] {
  const segments: { type: "text" | "buttons"; content: string; parsed?: ButtonPrompt }[] = [];
  const jsonPattern = /```json\s*\n([\s\S]*?)\n```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = jsonPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    try {
      const obj = JSON.parse(match[1]);
      if (obj.buttons && Array.isArray(obj.buttons)) {
        segments.push({ type: "buttons", content: match[1], parsed: obj as ButtonPrompt });
      } else {
        segments.push({ type: "text", content: match[0] });
      }
    } catch {
      segments.push({ type: "text", content: match[0] });
    }
    lastIndex = match.index + match[0].length;
  }

  // Also try to find bare JSON objects with buttons (not in code fences)
  if (segments.length === 0) {
    const bareJsonPattern = /\{[\s\S]*?"buttons"\s*:\s*\[[\s\S]*?\]\s*\}/g;
    lastIndex = 0;
    while ((match = bareJsonPattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ type: "text", content: text.slice(lastIndex, match.index) });
      }
      try {
        const obj = JSON.parse(match[0]);
        if (obj.buttons && Array.isArray(obj.buttons)) {
          segments.push({ type: "buttons", content: match[0], parsed: obj as ButtonPrompt });
        } else {
          segments.push({ type: "text", content: match[0] });
        }
      } catch {
        segments.push({ type: "text", content: match[0] });
      }
      lastIndex = match.index + match[0].length;
    }
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", content: text.slice(lastIndex) });
  }

  if (segments.length === 0 && text) {
    segments.push({ type: "text", content: text });
  }

  return segments;
}

function ButtonPromptCard({ data, onSelect }: { data: ButtonPrompt; onSelect: (value: string, label: string) => void }) {
  return (
    <div className="mt-2 space-y-2">
      {data.context && (
        <p className="text-xs text-gray-500 italic leading-relaxed">{data.context}</p>
      )}
      <p className="text-sm font-medium text-gray-800">{data.prompt}</p>
      <div className="flex flex-wrap gap-1.5">
        {data.buttons.map((btn) => (
          <button
            key={btn.value}
            onClick={() => onSelect(btn.value, btn.label)}
            className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-100 hover:border-brand-300 transition-colors"
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function isDiagnostic(text: string): boolean {
  return /⚠\s*(Out of Scope|Skill Issue Detected)/i.test(text);
}

function DiagnosticCard({ content }: { content: string }) {
  const isOutOfScope = /Out of Scope/i.test(content);
  return (
    <div className={`rounded-lg border-l-4 p-3 text-sm ${
      isOutOfScope
        ? "border-amber-400 bg-amber-50"
        : "border-red-400 bg-red-50"
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{isOutOfScope ? "⚠️" : "🔴"}</span>
        <span className={`text-xs font-semibold uppercase tracking-wider ${
          isOutOfScope ? "text-amber-700" : "text-red-700"
        }`}>
          {isOutOfScope ? "Out of Scope" : "Skill Issue"}
        </span>
      </div>
      <div className={`prose prose-sm max-w-none ${
        isOutOfScope
          ? "prose-headings:text-amber-800 prose-strong:text-amber-800"
          : "prose-headings:text-red-800 prose-strong:text-red-800"
      } prose-p:my-1 prose-li:my-0.5 prose-headings:mt-2 prose-headings:mb-1 prose-ul:my-1`}>
        <ReactMarkdown>{content.replace(/^>\s*\*\*⚠.*?\*\*\s*\n>\s*\n?/m, "").trim()}</ReactMarkdown>
      </div>
    </div>
  );
}

function AssistantMessage({ content, onButtonSelect }: { content: string; onButtonSelect: (value: string, label: string) => void }) {
  if (isDiagnostic(content)) {
    const diagnosticStart = content.search(/>\s*\*\*⚠/);
    const beforeDiagnostic = diagnosticStart > 0 ? content.slice(0, diagnosticStart).trim() : "";
    const diagnosticPart = diagnosticStart >= 0 ? content.slice(diagnosticStart) : content;
    const cleanedDiagnostic = diagnosticPart.replace(/^>\s?/gm, "").trim();

    return (
      <div className="space-y-3">
        {beforeDiagnostic && (
          <div className="prose prose-sm max-w-none prose-p:my-1">
            <ReactMarkdown>{beforeDiagnostic}</ReactMarkdown>
          </div>
        )}
        <DiagnosticCard content={cleanedDiagnostic} />
      </div>
    );
  }

  const segments = extractSegments(content);

  return (
    <div className="space-y-2">
      {segments.map((seg, i) =>
        seg.type === "buttons" && seg.parsed ? (
          <ButtonPromptCard key={i} data={seg.parsed} onSelect={onButtonSelect} />
        ) : (
          <div key={i} className="prose prose-sm max-w-none prose-p:my-1 prose-li:my-0.5 prose-headings:mt-2 prose-headings:mb-1 prose-a:text-brand-600 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-brand-300 prose-blockquote:text-gray-700 prose-blockquote:not-italic prose-blockquote:bg-gray-50 prose-blockquote:rounded prose-blockquote:py-1 prose-blockquote:px-3">
            <ReactMarkdown>{seg.content.trim()}</ReactMarkdown>
          </div>
        )
      )}
    </div>
  );
}

export default function TestChat({ skillContent, onClose }: TestChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback((msg: string) => {
    if (!msg.trim() || streaming) return;

    setMessages((prev) => [...prev, { role: "user", content: msg.trim() }]);
    setInput("");
    setStreaming(true);

    let assistantContent = "";
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    controllerRef.current = createTestStream(
      skillContent,
      msg.trim(),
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
  }, [streaming, skillContent, threadId]);

  const handleButtonSelect = useCallback((_value: string, label: string) => {
    sendMessage(label);
  }, [sendMessage]);

  const handleSend = useCallback(() => {
    sendMessage(input);
  }, [input, sendMessage]);

  const reset = () => {
    controllerRef.current?.abort();
    setMessages([]);
    setThreadId(undefined);
    setStreaming(false);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Test Agent</h3>
          <p className="text-xs text-gray-500">Chat as a customer to test this skill</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="btn-secondary text-xs !px-2.5 !py-1.5">
            Reset
          </button>
          {onClose && (
            <button onClick={onClose} className="btn-secondary text-xs !px-2.5 !py-1.5">
              Close
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center px-6 text-center">
            <div>
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-100">
                <svg className="h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 1.037-.443 48.261 48.261 0 0 0 5.048-.37c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-700">Test this skill</p>
              <p className="mt-1 text-xs text-gray-400 leading-relaxed">
                Send a message as a customer would. The agent will respond using the skill you're editing.
              </p>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="mr-2 mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                AI
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-gray-200 text-gray-800 shadow-sm"
              }`}
            >
              {msg.role === "user" ? (
                <span>{msg.content}</span>
              ) : msg.content ? (
                <AssistantMessage content={msg.content} onButtonSelect={handleButtonSelect} />
              ) : streaming && i === messages.length - 1 ? (
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: "300ms" }} />
                </span>
              ) : null}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Type a customer question..."
            className="input flex-1"
            disabled={streaming}
          />
          <button onClick={handleSend} disabled={streaming || !input.trim()} className="btn-primary">
            {streaming ? (
              <span className="inline-flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "0ms" }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "150ms" }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-white" style={{ animationDelay: "300ms" }} />
              </span>
            ) : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
