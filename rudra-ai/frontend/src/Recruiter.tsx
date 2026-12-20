import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Github,
  Linkedin,
  Mail,
  UserRound,
  Code2,
  X,
  Layers,
  PanelsTopLeft,
  Server,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  ChevronRight,
  Search,
  Cpu,
  Database,
  Cloud,
  Workflow,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import profile from "../../backend/profile.json" with { type: "json" };
import { Dialog, CopyButton } from "./Shared";
import {
  skills,
  mailFor,
  matchSkills,
  rolePrompt,
  roleRequirements,
  type Role,
} from "./knowledge";

// A new tab can open a local PDF blob on browsers that block navigation to
// a data URL. The regular web build uses the original, shareable PDF URL.
const pdf = "./Rudra-Shekhar-Pandey.pdf";
export const viewer = pdf.startsWith("data:")
  ? URL.createObjectURL(
      new Blob(
        [Uint8Array.from(atob(pdf.split(",")[1]), (c) => c.charCodeAt(0))],
        { type: "application/pdf" },
      ),
    )
  : pdf;
const icons = [
  Layers,
  PanelsTopLeft,
  Server,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
];
const categories = [
  Code2,
  Cpu,
  PanelsTopLeft,
  Server,
  Database,
  BrainCircuit,
  Cloud,
  Workflow,
];

export function Shortcuts({ contact }: { contact: () => void }) {
  return (
    <div className="wrap dock" role="group" aria-label="Portfolio shortcuts">
      <a
        href={viewer}
        target="_blank"
        rel="noopener"
        title="Open résumé in a new tab"
      >
        <span>
          <FileText />
        </span>
        Résumé.pdf
      </a>
      <button onClick={contact}>
        <span>
          <Mail />
        </span>
        Contact
      </button>
      <a href={profile.links.GitHub} target="_blank" rel="noreferrer">
        <span>
          <Github />
        </span>
        GitHub
      </a>
      <a href="#Skills">
        <span>
          <Code2 />
        </span>
        Skills
      </a>
      <a href="#Roles">
        <span>
          <BriefcaseBusiness />
        </span>
        Roles
      </a>
      <a href="#About">
        <span>
          <UserRound />
        </span>
        About me
      </a>
      <a href={profile.links.LinkedIn} target="_blank" rel="noreferrer">
        <span>
          <Linkedin />
        </span>
        LinkedIn
      </a>
    </div>
  );
}
export function Contact({ role, close }: { role?: Role; close: () => void }) {
  const subject = role
    ? role.title + " opportunity"
    : "Opportunity for Rudra Shekhar Pandey";
  const gmail =
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(profile.email) +
    "&su=" +
    encodeURIComponent(subject);
  return (
    <Dialog label="Contact Rudra" small close={close}>
      <div className="contactCard scroll">
        <button
          className="close icon"
          aria-label="Close contact"
          onClick={close}
        >
          <X size={18} />
        </button>
        <img src="./rudra.webp" alt="Rudra Shekhar Pandey" />
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <p>
          {role
            ? role.title + " opportunity"
            : "Opportunities and collaborations"}
        </p>
        <div className="email">
          <a href={mailFor(role)}>{profile.email}</a>
          <CopyButton text={profile.email} />
        </div>
        <a className="primary" href={mailFor(role)}>
          <Mail size={18} /> Write an email
        </a>
        <div className="byContact">
          <a href={gmail} target="_blank" rel="noreferrer">
            Open Gmail <ArrowUpRight size={16} />
          </a>
          <a href={profile.links.LinkedIn} target="_blank" rel="noreferrer">
            <Linkedin size={16} />
            LinkedIn <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </Dialog>
  );
}
export function RoleSelector({
  selected,
  choose,
}: {
  selected?: Role;
  choose: (r: Role) => void;
}) {
  return (
    <div className="rolelist" role="group" aria-label="Explore six roles">
      {profile.roles.map((r, i) => {
        const Icon = icons[i];
        return (
          <button
            key={r.id}
            onClick={() => choose(r)}
            aria-pressed={selected?.id === r.id}
          >
            <Icon size={19} />
            <span>{r.title}</span>
            <ChevronRight size={17} />
          </button>
        );
      })}
    </div>
  );
}
export function Roles({
  ask,
  match,
  contact,
}: {
  ask: (q: string) => void;
  match: (r: Role) => void;
  contact: (r: Role) => void;
}) {
  const [role, choose] = useState(profile.roles[0]);
  const project = profile.projects.find((p) => p.id === role.project)!;
  return (
    <section id="Roles" className="wrap block">
      <h2>
        Roles I’m open to<span>.</span>
      </h2>
      <p className="introLine">
        Choose a role to see relevant work, then compare the skills you need.
      </p>
      <div className="rolepanel">
        <RoleSelector selected={role} choose={choose} />
        <div className="roleinfo" aria-live="polite">
          <small>{role.title}</small>
          <h3>{role.focus}</h3>
          <p>{role.evidence}</p>
          <div className="tags">
            {matchSkills(roleRequirements(role)).matched.map((m) => (
              <span key={m.name}>{m.name}</span>
            ))}
          </div>
          <a
            className="example"
            href={project.github}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={17} /> {project.name} <ArrowUpRight size={16} />
          </a>
          <div className="roleactions">
            <button className="primary" onClick={() => match(role)}>
              Match skills <ArrowRight size={16} />
            </button>
            <button onClick={() => ask(rolePrompt(role))}>
              <Sparkles size={16} />
              Ask my AI
            </button>
            <button onClick={() => contact(role)}>
              <Mail size={16} />
              Contact me
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Skills() {
  const [filter, set] = useState("");
  const q = filter.trim().toLowerCase();
  const matched = new Set(matchSkills(q).matched.map((s) => s.name));
  const groups = Object.entries(profile.skills).map(([title, list], i) => ({
    title,
    Icon: categories[i],
    items: list.filter(
      (s) =>
        title.toLowerCase().includes(q) ||
        s.toLowerCase().includes(q) ||
        matched.has(s),
    ),
  }));
  return (
    <section className="wrap block" id="Skills">
      <div className="row skillHead">
        <h2>
          Technical skills<span>.</span>
        </h2>
        <div className="skillTools">
          <label>
            <Search size={17} />
            <input
              type="search"
              placeholder="Find a skill"
              aria-label="Find a skill"
              value={filter}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <div className="copySkills">
            <CopyButton label="Copy all" text={skills.join(", ")} />
          </div>
        </div>
      </div>
      <div className="skillgrid">
        {groups.map(
          ({ title, items, Icon }) =>
            items.length > 0 && (
              <article key={title}>
                <h3>
                  <Icon size={19} />
                  {title}
                </h3>
                <div className="tags">
                  {items.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </article>
            ),
        )}
      </div>
      {groups.every((g) => g.items.length === 0) && (
        <p role="status">
          No matching skill in this profile.{" "}
          <button className="text" onClick={() => set("")}>
            Show all skills
          </button>
        </p>
      )}
    </section>
  );
}
