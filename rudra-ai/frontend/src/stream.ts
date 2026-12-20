import type { Message } from "./knowledge";
export async function readStream(
  response: Response,
  append: (s: string) => void,
) {
  if (
    !response.ok ||
    !response.body ||
    !response.headers.get("content-type")?.includes("application/x-ndjson")
  )
    throw Error("Unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "",
    full = "",
    done = false;
  try {
    while (!done) {
      const chunk = await reader.read();
      if (chunk.done) break;
      pending += decoder.decode(chunk.value, { stream: true });
      const parts = pending.split("\n");
      pending = parts.pop()!;
      for (const part of parts) {
        if (!part.trim()) continue;
        const item = JSON.parse(part);
        if (item.error) throw Error("Unavailable");
        if (item.done) {
          done = true;
          break;
        }
        if (typeof item.text === "string") {
          full += item.text;
          append(full);
        }
      }
    }
    if (!done || !full.trim()) throw Error("Incomplete response");
    return full;
  } finally {
    await reader.cancel().catch(() => {});
  }
}
export function payload(message: string, history: Message[]) {
  return {
    message,
    history: history
      .filter((m) => m.content.trim() && m.source !== "Stopped")
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1700) })),
  };
}
