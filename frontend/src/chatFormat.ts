import type { Root } from "mdast";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import type { Options } from "react-markdown";

const divider = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$/;

// A header is just prose until the separator arrives. Hold only unfinished
// table lines while tokens are coming in, without delaying ordinary prose.
export function displayMarkdown(raw: string, streaming = false): string {
  let text = raw.replace(/\r\n?/g, "\n");
  if (!text.includes("|")) return text;

  // Some replies join pipe-bounded rows on one line, or wrap a complete
  // Markdown table in a code block. Only repair unambiguous table shapes.
  text = text.replace(/^[ \t]*\|[^\n]*\|[ \t]*\|[ \t]*:?-+[^\n]*/gm, (line) => {
    const rows = line.split(/(?<=\|)[ \t]+(?=\|)/);
    return rows.some((row) => divider.test(row)) ? rows.join("\n") : line;
  });
  if (streaming) {
    // An opening Markdown fence can appear before its closing token.
    // Hold the fenced table until the wrapper can be removed as a pair.
    text = text.replace(
      /^`{3}(?:markdown|md)?[ \t]*\n(?:[ \t]*\|.*\n)*[ \t]*(?:\|.*|`{0,2})$(?![\s\S])/gim,
      "",
    );
  }
  text = text.replace(
    /^`{3}(?:markdown|md)?[ \t]*\n((?:[ \t]*\|.*\n)+)`{3}[ \t]*$/gim,
    (code, body: string) =>
      divider.test(body.split("\n")[1]) ? body.trimEnd() : code,
  );

  const lines = text.split("\n");
  if (streaming) {
    const last = lines.at(-1)!;
    const prev = lines.at(-2) ?? "";
    const partialDivider = /^[\s|:-]*$/.test(last);
    if (last.includes("|") || (prev.includes("|") && partialDivider)) {
      lines.pop();
      if (
        partialDivider &&
        prev.includes("|") &&
        !divider.test(prev) &&
        !lines.at(-2)?.includes("|")
      )
        lines.pop();
    }
  }

  // Keep a following paragraph out of the final table row even when the
  // model omits the blank line. Leave normal text and inline pipes intact.
  let inTable = false;
  return lines
    .map((line, i) => {
      if (divider.test(line) && lines[i - 1]?.includes("|")) inTable = true;
      if (inTable && !line.includes("|")) {
        inTable = false;
        if (line.trim()) return "\n" + line;
      }
      return line;
    })
    .join("\n")
    .trimEnd();
}

// Keep native table semantics. The same column names label stacked cells
// on phones and provide context when a row is copied or read aloud.
function labelTables() {
  return (root: Root) => {
    for (const table of root.children) {
      if (table.type !== "table") continue;
      const [header, ...rows] = table.children;
      const labels = header.children.map((cell) =>
        toString(cell, { includeHtml: false }),
      );
      for (const row of [header, ...rows]) {
        row.children.forEach((cell, i) => {
          cell.data = {
            hProperties:
              row === header
                ? { scope: "col" }
                : { "data-label": labels[i] ?? "" },
          };
          // Convert a literal line break to a Markdown break without enabling HTML.
          cell.children = cell.children.map((part) =>
            part.type === "html" && /^<br\s*\/?>$/i.test(part.value)
              ? { type: "break" }
              : part,
          );
        });
      }
    }
  };
}

export const replyPlugins: Options["remarkPlugins"] = [remarkGfm, labelTables];

// Read only the rendered, filtered content. Never copy hidden Markdown,
// unverified link destinations or the table's separator characters.
export function replyText(body: HTMLElement, withLinks: boolean) {
  const copy = body.cloneNode(true) as HTMLElement;
  if (withLinks) {
    copy.querySelectorAll("a[href]").forEach((a) => {
      const url = a.getAttribute("href")!;
      if (url !== a.textContent && !url.startsWith("mailto:"))
        a.append(" (" + url + ")");
    });
  }
  copy.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  copy.querySelectorAll("table").forEach((table) => {
    const rows = Array.from(table.querySelectorAll("tbody tr"), (row) =>
      Array.from(row.querySelectorAll("td"), (cell) =>
        [cell.dataset.label, cell.textContent?.trim()]
          .filter(Boolean)
          .join(" — "),
      ).join("\n"),
    );
    table.replaceWith(rows.join("\n\n") + "\n\n");
  });
  copy.querySelectorAll("li").forEach((li) => li.prepend("• "));
  copy
    .querySelectorAll("p,h1,h2,h3,h4,h5,h6,li,pre,blockquote")
    .forEach((block) => block.append("\n"));
  return (copy.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}
