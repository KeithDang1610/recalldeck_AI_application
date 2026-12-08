import type { ParseRequest, ParseResponse } from "../types/parsing";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export async function parseQA(payload: ParseRequest): Promise<ParseResponse> {
  const response = await fetch(`${API_BASE}/api/parse-qa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.detail ?? message;
    } catch {
      // Keep fallback message when response is not JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<ParseResponse>;
}
