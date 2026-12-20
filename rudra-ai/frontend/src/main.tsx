import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowUp,
  Sun,
  Moon,
  Menu,
  X,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  FolderCode,
  Layers,
  BriefcaseBusiness,
  Trophy,
  GraduationCap,
  Code2,
  ArrowRight,
  BadgeCheck,
  MessageCircle,
} from "lucide-react";
import data from "../../backend/profile.json" with { type: "json" };
import { Orb } from "./Orb";
import { Art } from "./Art";
import { Assistant } from "./Assistant";
import "./styles.css";
import "./recruiter.css";
import { Shortcuts, Contact, Roles, Skills } from "./Recruiter";
import type { Role } from "./knowledge";

type Project = (typeof data.projects)[number];
import { Dialog, CopyButton, Prompt } from "./Shared";
function Profiles() {
  return (
    <div className="profiles">
      {Object.entries(data.links).map(([name, url], i) => (
        <a key={name} href={url} target="_blank" rel="noreferrer">
          {i === 0 ? (
            <Github />
          ) : i === 1 ? (
            <Linkedin />
          ) : i === 2 ? (
            <Code2 />
          ) : (
            <BadgeCheck />
          )}
          {name}
          <ArrowUpRight size={14} />
        </a>
      ))}
    </div>
  );
}
function Links({ p }: { p: Project }) {
  return (
    <div className="links">
      {p.live && (
        <a target="_blank" rel="noreferrer" href={p.live}>
          Live demo <ArrowUpRight />
        </a>
      )}
      <a target="_blank" rel="noreferrer" href={p.github}>
        <Github /> GitHub
      </a>
    </div>
  );
}
function App() {
  const [light, theme] = useState(() => {
    try {
      return localStorage.getItem("theme") === "light";
    } catch {
      return false;
    }
  });
  const [menu, toggle] = useState(false),
    [active, nav] = useState("Home");
  const [project, detail] = useState<Project | null>(null);
  const [contact, showContact] = useState<{ role?: Role } | null>(null);
  const [session, open] = useState<null | {
    tab: "chat" | "match" | "roles";
    q: string;
    role?: Role;
  }>(null);
  const [hasChat, setChat] = useState(() => {
    try {
      return !!sessionStorage.getItem("chat");
    } catch {
      return false;
    }
  });
  const ask = (q = "") => {
    detail(null);
    open({ tab: "chat", q });
  };
  const match = () => open({ tab: "match", q: "" });
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    try {
      localStorage.setItem("theme", light ? "light" : "dark");
    } catch {}
  }, [light]);
  const sections = ["Home", "Projects", "Roles", "Skills", "About", "Contact"];
  useEffect(() => {
    const update = () => {
      let s = "Home";
      for (const name of sections)
        if (
          document.getElementById(name)!.getBoundingClientRect().top <=
          innerHeight * 0.32
        )
          s = name;
      nav(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 3
          ? "Contact"
          : s,
      );
    };
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a
            href="#Home"
            aria-label="Rudra home"
            className="brand"
            onClick={() => toggle(false)}
          >
            <img src="./mark.svg" alt="" />
            Rudra<span>.</span>
          </a>
          <nav className={menu ? "expanded" : ""}>
            {sections.map((n) => (
              <a
                key={n}
                href={"#" + n}
                aria-current={n === active ? "location" : undefined}
                onClick={() => toggle(false)}
              >
                {n}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              className="theme icon"
              aria-label={light ? "Dark mode" : "Light mode"}
              onClick={() => theme(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <a
              download="Rudra-Shekhar-Pandey.pdf"
              className="resume"
              href="./Rudra-Shekhar-Pandey.pdf"
            >
              <Download size={16} />
              Résumé
            </a>
            <button
              aria-expanded={menu}
              aria-label="Toggle menu"
              className="menu icon"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main onClick={() => toggle(false)}>
        <section id="Home">
          <div className="wrap hero">
            <div className="intro">
              <div className="status">
                <i />
                Open to opportunities
              </div>
              <h1>
                Rudra Shekhar
                <br />
                <span>Pandey.</span>
              </h1>
              <p className="bio">
                I build <strong>full-stack web apps</strong> and{" "}
                <strong>AI tools</strong> in Kolkata. I’m open to frontend,
                backend, AI/ML and data science roles.
              </p>
              <Prompt submit={ask} home />
              <div className="chips">
                <button onClick={() => ask("Tell me about your projects.")}>
                  <FolderCode />
                  My projects
                </button>
                <button onClick={() => open({ tab: "roles", q: "" })}>
                  <Layers />
                  Explore roles
                </button>
                <button onClick={match}>
                  <BriefcaseBusiness />
                  Match a job
                </button>
              </div>
              {import.meta.env.VITE_API_URL && (
                <p className="privacy">
                  Chat uses Groq. Please leave out private information.
                </p>
              )}
            </div>
            <Orb suspended={!!session || !!project || !!contact} />
          </div>
        </section>
        <Shortcuts contact={() => showContact({})} />
        <section id="Projects" className="wrap block">
          <div className="row">
            <h2>
              Selected projects<span>.</span>
            </h2>
            <a
              className="subtle"
              href={data.links.GitHub}
              target="_blank"
              rel="noreferrer"
            >
              <Github size={17} />
              View GitHub <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="grid">
            {data.projects.map((p) => (
              <article className="card" key={p.id}>
                <button
                  className="cover"
                  onClick={() => detail(p)}
                  aria-label={"Explore " + p.name}
                >
                  <Art id={p.id} />
                  <span>
                    <ArrowUpRight />
                  </span>
                </button>
                <div className="desc">
                  <h3>
                    <button onClick={() => detail(p)}>{p.name}</button>
                  </h3>
                  <p>{p.intro}</p>
                  <div className="tags">
                    {p.stack.slice(0, 3).map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  <Links p={p} />
                </div>
              </article>
            ))}
          </div>
        </section>
        <Roles
          match={(role) => open({ tab: "match", q: "", role })}
          ask={ask}
          contact={(role) => showContact({ role })}
        />
        <Skills />
        <section id="About" className="wrap block">
          <h2>
            About me<span>.</span>
          </h2>
          <div className="columns">
            <div>
              <p className="lead">
                I’m studying Computer Science and Technology at B. P. Poddar
                Institute of Management & Technology in Kolkata. I like working
                across the stack, from the interface people use to the search
                and retrieval systems behind it.
              </p>
              <div className="aboutLinks">
                <a href={data.links.LinkedIn} target="_blank" rel="noreferrer">
                  <Linkedin size={17} />
                  LinkedIn
                </a>
                <button onClick={() => showContact({})}>
                  <Mail size={17} />
                  Contact me
                </button>
              </div>
            </div>
            <div>
              <h3>
                <GraduationCap />
                Education
              </h3>
              {data.education.map((e) => (
                <div className="fact" key={e.title}>
                  <small>
                    {e.years} · {e.grade}
                  </small>
                  <strong>{e.title}</strong>
                  <p>{e.school}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid achievements">
            {data.achievements.map((a, i) => (
              <div key={a.title}>
                {i === 0 ? <Code2 /> : i === 1 ? <Trophy /> : <BadgeCheck />}
                <h3>{a.title}</h3>
                <p>{a.detail}</p>
              </div>
            ))}
          </div>
          <div className="recruit">
            <div>
              <h3>Have a role in mind?</h3>
              <p>Compare the skills in your job description with my work.</p>
            </div>
            <button className="primary" onClick={match}>
              Match a job <ArrowRight size={18} />
            </button>
          </div>
        </section>
        <section className="block wrap" id="Contact">
          <div className="location">
            <MapPin size={16} /> Kolkata, India
          </div>
          <h2>
            Let’s talk<span>.</span>
          </h2>
          <div className="email">
            <a href={"mailto:" + data.email}>
              <Mail />
              {data.email}
            </a>
            <CopyButton text={data.email} />
          </div>
          <Profiles />
        </section>
      </main>
      <footer className="wrap row">
        <span>
          © {new Date().getFullYear()} {data.name}
        </span>
        <a href="#Home">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
      {(active !== "Home" || hasChat) && !session && !project && !contact && (
        <button className="float" onClick={() => ask()}>
          <MessageCircle size={18} />
          {hasChat ? "Resume chat" : "Ask my AI"}
        </button>
      )}
      {contact && (
        <Contact role={contact.role} close={() => showContact(null)} />
      )}
      {project && (
        <Dialog label={project.name} small close={() => detail(null)}>
          <div className="scroll">
            <Art id={project.id} />
            <button
              className="close icon"
              aria-label="Close project"
              onClick={() => detail(null)}
            >
              <X />
            </button>
            <div className="desc">
              <small>{project.category}</small>
              <h2>{project.name}</h2>
              {project.details.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <div className="tags">
                {project.stack.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
              <Links p={project} />
              <button
                className="primary"
                onClick={() =>
                  ask("Explain the architecture of " + project.name + ".")
                }
              >
                <Sparkles size={17} />
                Ask about {project.name}
              </button>
            </div>
          </div>
        </Dialog>
      )}
      {session && (
        <Assistant
          initial={session}
          close={(has: boolean) => {
            setChat(has);
            open(null);
          }}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
