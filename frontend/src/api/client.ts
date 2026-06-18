const BASE = "";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, body.error || "Request failed", body.details);
  }

  return res.json();
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: string[]
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: import("../types/index.js").User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    me: () => request<import("../types/index.js").User>("/api/auth/me"),
  },

  skills: {
    list: () => request<import("../types/index.js").SkillSummary[]>("/api/skills"),
    get: (id: string) => request<import("../types/index.js").SkillDetail>(`/api/skills/${id}`),
    create: (content: string, changeSummary?: string) =>
      request<{ id: string; name: string; slug: string; status: string; currentVersionId: string; versionNumber: number }>(
        "/api/skills",
        { method: "POST", body: JSON.stringify({ content, changeSummary }) }
      ),
    update: (id: string, content: string, changeSummary?: string) =>
      request<{ id: string; name: string; status: string; currentVersionId: string; versionNumber: number }>(
        `/api/skills/${id}`,
        { method: "PUT", body: JSON.stringify({ content, changeSummary }) }
      ),
    versions: (id: string) =>
      request<import("../types/index.js").VersionSummary[]>(`/api/skills/${id}/versions`),
    getVersion: (skillId: string, versionId: string) =>
      request<import("../types/index.js").SkillVersion>(`/api/skills/${skillId}/versions/${versionId}`),
    submit: (id: string, reviewerId?: string) =>
      request<{ reviewId: string; skillId: string; status: string }>(
        `/api/skills/${id}/submit`,
        { method: "POST", body: JSON.stringify({ reviewerId }) }
      ),
  },

  reviews: {
    list: () => request<import("../types/index.js").ReviewSummary[]>("/api/reviews"),
    get: (id: string) => request<import("../types/index.js").ReviewDetail>(`/api/reviews/${id}`),
    assign: (id: string) =>
      request<{ id: string; status: string }>(`/api/reviews/${id}/assign`, { method: "POST" }),
    approve: (id: string, feedback?: string, testResults?: string) =>
      request<{ id: string; status: string; skillStatus: string }>(
        `/api/reviews/${id}/approve`,
        { method: "POST", body: JSON.stringify({ feedback, testResults }) }
      ),
    reject: (id: string, feedback: string) =>
      request<{ id: string; status: string }>(
        `/api/reviews/${id}/reject`,
        { method: "POST", body: JSON.stringify({ feedback }) }
      ),
    requestChanges: (id: string, feedback: string) =>
      request<{ id: string; status: string }>(
        `/api/reviews/${id}/request-changes`,
        { method: "POST", body: JSON.stringify({ feedback }) }
      ),
  },
};

export function createAssistStream(
  prompt: string,
  currentContent: string,
  threadId?: string,
  onToken?: (token: string) => void,
  onDone?: (data: { threadId: string; content: string }) => void,
  onError?: (err: string) => void
): AbortController {
  const controller = new AbortController();
  const token = getToken();

  fetch("/api/skills/assist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ prompt, currentContent, threadId }),
    signal: controller.signal,
  }).then(async (res) => {
    if (!res.ok || !res.body) {
      onError?.("Failed to connect to writing assistant");
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      let currentEvent = "";
      for (const line of lines) {
        if (line.startsWith("event: ")) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (currentEvent === "token") onToken?.(data.content);
            else if (currentEvent === "done") onDone?.(data);
            else if (currentEvent === "error") onError?.(data.message);
          } catch { /* skip malformed */ }
        }
      }
    }
  }).catch((err) => {
    if (err.name !== "AbortError") onError?.(err.message);
  });

  return controller;
}

export function createTestStream(
  skillContent: string,
  message: string,
  threadId?: string,
  onToken?: (token: string) => void,
  onDone?: (data: { threadId: string; content: string }) => void,
  onError?: (err: string) => void
): AbortController {
  const controller = new AbortController();
  const token = getToken();

  fetch("/api/skills/test-agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ content: skillContent, message, threadId }),
    signal: controller.signal,
  }).then(async (res) => {
    if (!res.ok || !res.body) {
      onError?.("Failed to connect to test agent");
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      let currentEvent = "";
      for (const line of lines) {
        if (line.startsWith("event: ")) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (currentEvent === "token") onToken?.(data.content);
            else if (currentEvent === "done") onDone?.(data);
            else if (currentEvent === "error") onError?.(data.message);
          } catch { /* skip malformed */ }
        }
      }
    }
  }).catch((err) => {
    if (err.name !== "AbortError") onError?.(err.message);
  });

  return controller;
}
