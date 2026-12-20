// Run after an offline-mode production build. Inline just our one-page bundle
// and public assets so file:// also works after the ZIP is extracted.
import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync("dist/" + path, "utf8");
const data = (path, type) =>
  "data:" + type + ";base64," + readFileSync("dist/" + path).toString("base64");
const original = read("index.html");
const source = original.match(/<script [^>]*src="\.\/([^"]+)"[^>]*><\/script>/);
const styles = original.match(
  /<link [^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/,
);
if (!source || !styles)
  throw Error("Expected a single Vite bundle. Check dist/index.html");
const js = read(source[1]);
if (js.includes("https://api.groq.com") || js.includes("http://127.0.0.1:8000"))
  throw Error("Rebuild with the API URL empty.");
const html = original
  .replace(
    source[0],
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(styles[0], () => "<style>" + read(styles[1]) + "</style>")
  .replaceAll("./rudra.webp", data("rudra.webp", "image/webp"))
  .replaceAll("./mark.svg", data("mark.svg", "image/svg+xml"))
  .replaceAll(
    "./Rudra-Shekhar-Pandey.pdf",
    data("Rudra-Shekhar-Pandey.pdf", "application/pdf"),
  );
writeFileSync("../OPEN-ME.html", html);
