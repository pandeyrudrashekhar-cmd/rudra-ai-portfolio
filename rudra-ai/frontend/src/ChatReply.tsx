import { memo } from "react";
import Markdown, { type Components } from "react-markdown";
import profile from "../../backend/profile.json" with { type: "json" };
import { displayMarkdown, replyPlugins } from "./chatFormat";

const destinations = new Map<string, string>();
for (const [label, url] of Object.entries(profile.links))
  destinations.set(url, label);
for (const project of profile.projects) {
  destinations.set(project.github, project.name + " on GitHub");
  if (project.live) destinations.set(project.live, project.name + " demo");
}
destinations.set("mailto:" + profile.email, profile.email);

const components: Components = {
  img: () => null,
  a: ({ href, children }) => {
    const label = href && destinations.get(href);
    if (!label) return <>{children}</>;
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children === href ? label : children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="replyTable">
      <table>{children}</table>
    </div>
  ),
};

// Previously completed messages need no work as a new answer streams in.
export const ChatReply = memo(function ChatReply({
  content,
  streaming,
}: {
  content: string;
  streaming: boolean;
}) {
  const markdown = displayMarkdown(content, streaming);
  return (
    <div className="replyBody">
      {markdown ? (
        <Markdown skipHtml remarkPlugins={replyPlugins} components={components}>
          {markdown}
        </Markdown>
      ) : (
        <span role="status" className="typing">
          Thinking…
        </span>
      )}
    </div>
  );
});
