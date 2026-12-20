import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { displayMarkdown } from "../src/chatFormat.ts";
import profile from "../../backend/profile.json" with { type: "json" };

let server, ChatReply;
before(async () => {
  server = await createServer({
    appType: "custom",
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  ({ ChatReply } = await server.ssrLoadModule("/src/ChatReply.tsx"));
});
after(async () => {
  await server?.close();
});

function render(content, streaming = false) {
  return renderToStaticMarkup(createElement(ChatReply, { content, streaming }));
}
const comparison = [
  "| Project | What it does | Why it stands out |",
  "|---|---|---|",
  "| **CareerPilot AI** | Document retrieval | ONNX<br>• pgvector |",
  "| **CraftAI** | Website builder | Live previews |",
  "| **Price Compare** | Compares prices | Three platforms |",
];

test("renders the project comparison with labelled cells, emphasis and safe breaks", () => {
  const result = render("**Projects**\n\n" + comparison.join("\n"));
  assert.match(result, /<table>/);
  assert.equal(result.match(/<tr>/g).length, 4);
  assert.match(result, /<th scope="col">Project<\/th>/);
  assert.match(
    result,
    /<td data-label="Project"><strong>CareerPilot AI<\/strong>/,
  );
  assert.match(result, /ONNX<br\s*\/?>\s*• pgvector/);
  assert.doesNotMatch(result, /\|/);
});

test("two-column role comparison preserves a following paragraph and inline punctuation", () => {
  const html = render(
    "| Criterion | Evidence |\r\n| :--- | ---: |\r\n| Model | **ONNX** |\r\nFollow up.",
  );
  assert.match(html, /<td data-label="Evidence"[^>]*><strong>ONNX<\/strong>/);
  assert.match(html, /<\/table><\/div>\s*<p>Follow up\.<\/p>/);
  assert.match(render("React | Node.js"), /<p>React \| Node.js<\/p>/);
  assert.match(render("Project | Details\n--- | ---\nOne | A \\| B"), /A \| B/);
});

test("streaming headers and partial separators never flash as raw pipes", () => {
  const input = "Projects\n\n" + comparison.join("\n");
  for (let i = 1; i <= input.length; i++) {
    const partial = input.slice(0, i);
    if (
      partial.endsWith("\n") ||
      partial.endsWith("|") ||
      partial.endsWith("-")
    ) {
      assert.doesNotMatch(render(partial, true), /\|/, partial);
    }
  }
  assert.equal(displayMarkdown("A direct answer", true), "A direct answer");
  assert.match(render(input), /Price Compare/);
});

test("handles pasted single-line tables and Markdown-wrapped replies", () => {
  assert.match(render(comparison.join(" ")), /<table>/);
  assert.doesNotMatch(
    render("```markdown\n" + comparison.join("\n"), true),
    /\|/,
  );
  assert.match(
    render("```markdown\n" + comparison.join("\n") + "\n```"),
    /<table>/,
  );
  assert.match(render("```js\nconst x = a | b\n```"), /<pre><code/);
});

test("project links stay allowlisted and raw HTML and images stay disabled", () => {
  const html = render(
    [
      "| Contact | Resource |",
      "| --- | --- |",
      "| " + profile.email + " | " + profile.links.LinkedIn + " |",
      "| [Untrusted](https://example.org) | ![image](https://example.org/a.png) |",
      '| <img src="https://example.org/b.png"> | <script>alert(1)</script> |',
    ].join("\n"),
  );
  assert.ok(html.includes('href="' + profile.links.LinkedIn + '"'));
  assert.match(html, />LinkedIn<\/a>/);
  assert.ok(html.includes('href="mailto:' + profile.email + '"'));
  assert.doesNotMatch(html, /<img|<script|example\.org/);
});
