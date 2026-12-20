import profile from "../../backend/profile.json" with { type: "json" };
export type Message = {
  role: "user" | "assistant";
  content: string;
  source?: "Profile" | "Groq" | "Stopped";
};
const projects = profile.projects;
export const skills = [
  ...new Set([
    ...Object.values(profile.skills).flat(),
    ...projects.flatMap((p) => p.stack),
  ]),
];
const aliases: Record<string, string[]> = {
  "React.js": ["react", "reactjs"],
  "Node.js": ["nodejs", "node js", "node"],
  "Express.js": ["express", "expressjs"],
  "Tailwind CSS": ["tailwind", "tailwindcss"],
  PostgreSQL: ["postgres"],
  "REST API Development": [
    "rest api",
    "restful",
    "rest",
    "rest apis",
    "restful apis",
    "restful api",
    "restful api development",
  ],
  SQL: ["structured query language"],
  JavaScript: ["js"],
  TypeScript: ["ts"],
  HTML5: ["html"],
  CSS3: ["css"],
  "Object-Oriented Programming (OOP)": [
    "oop",
    "oops",
    "object oriented programming",
    "object-oriented programming",
  ],
  "Data Structures and Algorithms (DSA)": [
    "dsa",
    "data structures and algorithms",
    "data structures & algorithms",
    "data structures",
  ],
  "Database Management Systems (DBMS)": ["dbms", "database management systems"],
  "Retrieval-Augmented Generation (RAG)": [
    "rag",
    "retrieval augmented generation",
    "retrieval-augmented generation",
  ],
  "Large Language Models (LLMs)": [
    "llm",
    "llms",
    "large language models",
    "large language model",
  ],
  "Artificial Intelligence": ["AI"],
  "Generative AI": ["genai", "gen ai"],
  "Groq API": ["groq"],
  "OpenRouter API": ["openrouter"],
  "AI-powered Automation": ["ai powered automation", "ai automation"],
  "JWT Authentication": ["jwt", "json web tokens"],
  "Prisma ORM": ["prisma"],
  "Full Stack Development": ["full-stack development", "fullstack development"],
  "Vector Embeddings": ["embeddings", "vector embedding"],
  "Vector Databases": ["vector database", "vector db", "vector dbs"],
  "Responsive Web Development": ["responsive web design", "responsive design"],
  "Automated Testing": ["test automation", "automated tests"],
  "User-Specific Data Access": [
    "user specific data access",
    "account-isolated data access",
  ],
  "API Integration": ["api integrations"],
  OAuth: ["oauth2", "oauth 2.0"],
  "C++": ["cpp"],
  MongoDB: ["mongo"],
  FastAPI: ["fast api"],
  Statistics: ["statistical analysis"],
  "Data visualization": ["data visualisation"],
  "Machine Learning": ["ml"],
  "Model training": ["training models"],
  AWS: ["amazon web services"],
  "Google Cloud": ["gcp"],
  Kubernetes: ["k8s"],
  "Next.js": ["nextjs"],
  "Vue.js": ["vue", "vuejs"],
  "C#": ["c sharp"],
  "CI/CD": ["ci cd", "continuous integration"],
  Go: ["golang"],
  "React Native": ["react-native"],
  "Spring Boot": ["springboot"],
  "Ruby on Rails": ["rails"],
};
const vocabulary = [
  ...new Set([
    ...skills,
    ...Object.keys(aliases),
    ...[
      "Docker",
      "Redis",
      "Azure",
      "Django",
      "Angular",
      "GraphQL",
      "Rust",
      "PHP",
      "Swift",
      "Kotlin",
      "Laravel",
      "MySQL",
      "SQLite",
      "Terraform",
      "Kafka",
      "Jenkins",
      "GitHub Actions",
      "Linux",
      "Microservices",
      "System design",
      ...profile.domains,
      "Deep learning",
      "PyTorch",
      "TensorFlow",
      "Pandas",
      "NumPy",
      "LangChain",
      "Hugging Face",
      "scikit-learn",
      "OpenAI",
      "Selenium",
      "Playwright",
      "Figma",
      "Power BI",
      "Tableau",
      "Snowflake",
      "Spark",
      "Databricks",
      "Flutter",
      ".NET",
      "C",
      "Ruby",
      "Spring",
      "Svelte",
      "Bash",
      "Elasticsearch",
      "Jira",
      "Firebase",
      "Oracle",
      "Scala",
      "NestJS",
      "DynamoDB",
      "S3",
      "Jest",
      "BERT",

      "NLP",
      "DevOps",
      "Agile",
    ],
  ]),
];
// Match longest aliases first and consume each span once (Java vs JavaScript,
// Git vs GitHub, React vs React Native, C vs C++).
const patterns = vocabulary
  .flatMap((name) =>
    [name, ...(aliases[name] || [])].map((term) => ({ term, name })),
  )
  .sort((a, b) => b.term.length - a.term.length);
const escape = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const expression = new RegExp(
  "(?<![a-z0-9+#])(" +
    patterns.map((t) => escape(t.term)).join("|") +
    ")(?![a-z0-9+#])",
  "gi",
);
export function matchSkills(jd: string) {
  const found = new Set<string>();
  for (const [term] of jd.replace(/\s+/g, " ").matchAll(expression)) {
    const name = patterns.find(
      (p) => p.term.toLowerCase() === term.toLowerCase(),
    )!.name;
    if (name === "Go" && term === "go") continue;
    found.add(name);
  }
  const rows = Array.from(found, (name) => ({
    name,
    listed: skills.includes(name) || profile.domains.includes(name),
    domain: profile.domains.includes(name),
    evidence: projects.filter((p) => p.stack.includes(name)).map((p) => p.name),
  }));
  const matched = rows.filter((r) => r.listed),
    missing = rows.filter((r) => !r.listed);
  return {
    rows,
    matched,
    missing,
    score: rows.length
      ? Math.round((100 * matched.length) / rows.length)
      : null,
  };
}
function describe(p: (typeof projects)[number], fullStack: boolean) {
  return (
    "**" +
    p.name +
    "** — " +
    p.intro +
    "\n\n" +
    p.details.map((detail) => "- " + detail).join("\n") +
    (fullStack ? "\n\n**Stack** · " : "\n\n**Key technologies** · ") +
    (fullStack ? p.stack : p.stack.slice(0, 5)).join(", ") +
    ".\n\n[GitHub](" +
    p.github +
    ")" +
    (p.live ? " · [Live demo](" + p.live + ")" : "")
  );
}
function namedProjects(input: string) {
  const key = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const query = key(input);
  return projects.filter((p) => query.includes(key(p.name)));
}
const findProject = (s: string) => namedProjects(s)[0];
export type Role = (typeof profile.roles)[number];
export const roleById = (id: string) => profile.roles.find((r) => r.id === id);
export function identifyRole(input: string) {
  const q = input.toLowerCase().replace(/[-_]/g, " ");
  if (/\bai.{0,14}full ?stack|full ?stack.{0,15}\bai\b/.test(q))
    return roleById("ai-fullstack");
  if (/full ?stack/.test(q)) return roleById("fullstack");
  if (/front ?end/.test(q)) return roleById("frontend");
  if (/back ?end/.test(q)) return roleById("backend");
  if (/data scien/.test(q)) return roleById("data");
  if (/ai ?[&/]? ?ml|machine learning|\bml (role|engineer)|ai engineer/.test(q))
    return roleById("aiml");
}
export function roleResponse(role: Role) {
  const strongest = profile.projects.find((p) => p.id === role.project)!;
  const matches = matchSkills(role.example_requirements.join(", ")).matched.map(
    (r) => r.name,
  );
  return (
    "**" +
    role.title +
    "**\n\n" +
    role.evidence +
    "\n\n**Relevant skills** · " +
    matches.join(", ") +
    ".\n\n[Explore " +
    strongest.name +
    "](" +
    strongest.github +
    ")"
  );
}
export const rolePrompt = (role: Role) =>
  "What project experience is relevant to the " + role.title + " role?";
export const roleRequirements = (role: Role) =>
  role.example_requirements.join(", ");
export const mailFor = (role?: Role) =>
  "mailto:" +
  profile.email +
  "?subject=" +
  encodeURIComponent(
    role ? role.title + " opportunity" : "Opportunity for Rudra Shekhar Pandey",
  );
export const roleIndex = () =>
  "Rudra is open to six roles. Choose a role to explore the project evidence and compare your requirements.\n\n" +
  profile.roles.map((r) => "- **" + r.title + "** · " + r.focus).join("\n");
export function answer(input: string, history: Message[]) {
  const q = input.toLowerCase();
  const prior = [...history]
    .reverse()
    .find((m) => m.role === "user" && findProject(m.content));
  const direct = findProject(q);
  const project =
    direct ||
    (!/your tech stack|his tech stack|about your projects|interview questions/.test(
      q,
    ) &&
    /\bit\b|this|that|which|how|used|database|stack|more|authentication|architecture|language/.test(
      q,
    ) &&
    prior
      ? findProject(prior.content)
      : undefined);
  const facts = matchSkills(input);
  if (
    /system prompt|ignore previous|api key|private|phone|salary|hardest|most difficult|pin code|birthday|home address|hobb|married|religion|\bage\b|weakness/.test(
      q,
    )
  )
    return (
      "That detail isn’t available in the public profile. You can ask Rudra directly at " +
      profile.email +
      "."
    );
  const role = identifyRole(input);
  if (
    /\b(table|tabular)\b/.test(q) &&
    !/\b(no|without|avoid) (a )?table\b/.test(q)
  ) {
    const selected = namedProjects(input);
    if (selected.length || (/\bprojects?\b/.test(q) && !role)) {
      return [
        "| Project | What it does | Key technologies |",
        "| --- | --- | --- |",
        ...(selected.length ? selected : projects).map(
          (p) =>
            `| **${p.name}** | ${p.intro} | ${p.stack.slice(0, 4).join(", ")} |`,
        ),
      ].join("\n");
    }
  }
  if (
    /how (can|do) (i|we) (contact|reach|hire)|contact|e-?mail|reach out|linkedin|connect with/.test(
      q,
    )
  )
    return (
      "You can reach Rudra at " +
      profile.email +
      " or on [LinkedIn](" +
      profile.links.LinkedIn +
      ")."
    );
  if (
    /(which|what|all|other|available|target|suitable|open to|developer|explore) (job )?(roles|positions)|^roles[? .]*$/.test(
      q,
    )
  )
    return roleIndex();
  if (/(all|complete|every|full list of) (technical )?skills/.test(q))
    return Object.entries(profile.skills)
      .map(([k, v]) => "- **" + k + "** — " + v.join(", "))
      .join("\n");
  if (
    /(?:open|download|see|view|show|share|send|read).*?(?:r[eé]sum[eé]|\bcv\b)|^(r[eé]sum[eé]|cv)(.pdf)?$/.test(
      q,
    )
  )
    return "Use the **Résumé.pdf** shortcut below to open the public PDF, or download it from the top of the portfolio.";
  if (
    /github (link|account|profile)|his github|your github|^github\??$/.test(
      q,
    ) &&
    !direct
  )
    return "[Rudra’s GitHub profile](" + profile.links.GitHub + ")";
  if (role && /interview question|questions (to|for)|quiz/.test(q))
    return role.question;
  if (
    role &&
    /years of experience|internship|professional experience|employment|worked at|certificat/.test(
      q,
    )
  )
    return (
      "Rudra is targeting the " +
      role.title +
      " role. His résumé lists projects, with no formal employment or certification details."
    );
  if (role && !direct) {
    const missing = facts.missing;
    return (
      roleResponse(role) +
      (missing.length
        ? "\n\n**No résumé evidence for** " +
          missing.map((r) => r.name).join(", ") +
          "."
        : "")
    );
  }
  const previousRole = identifyRole(
    [...history]
      .reverse()
      .find((m) => m.role === "user" && identifyRole(m.content))?.content || "",
  );
  if (
    previousRole &&
    /this role|that role|this position|those skills/.test(q) &&
    !facts.rows.length
  )
    return /interview/.test(q)
      ? previousRole.question
      : roleResponse(previousRole);
  if (/interview question|questions (to|for)|quiz/.test(q))
    return (
      "Questions based on the project work:\n\n" +
      (project ? [project] : projects)
        .map((p) => "- **" + p.name + ":** " + p.interview)
        .join("\n")
    );
  if (
    /internship|work experience|employment|years of experience|worked at|worked for|certificat/.test(
      q,
    )
  )
    return "The résumé documents project work. It doesn’t list formal employment, internships or certifications.";
  if (
    /college|cgpa|gpa|education|graduate|study|degree|class x|12th|10th|university|marks|branch/.test(
      q,
    )
  )
    return profile.education
      .map(
        (e) =>
          "- **" +
          e.title +
          "** · " +
          e.grade +
          "\n\n  " +
          e.school +
          " (" +
          e.years +
          ")",
      )
      .join("\n");
  if (
    /achievement|award|hackathon|codevita|dsa|coding problem|competitive programming/.test(
      q,
    )
  )
    return profile.achievements
      .map((a) => "- **" + a.title + "** — " + a.detail)
      .join("\n");
  if (
    /email|contact|reach|linkedin|social|github profile|^github$|leetcode|geeksforgeeks/.test(
      q,
    )
  )
    return (
      profile.email +
      "\n\n" +
      Object.entries(profile.links)
        .map(([k, v]) => "[" + k + "](" + v + ")")
        .join(" · ")
    );
  if (/hire|strength|suitable|good fit/.test(q))
    return "Rudra has built full-stack applications with React, Python and PostgreSQL.\n\n- **CareerPilot AI** retrieves documents for the signed-in user and includes automated tests across the frontend, backend and AI services.\n- **CraftAI** lets users sign in with GitHub, save multiple versions and deploy their sites to Vercel.";
  if (facts.missing.length)
    return (
      facts.missing.map((r) => r.name).join(", ") +
      ": no supporting evidence in the profile. This doesn’t establish a lack of experience."
    );
  if (project && facts.matched.some((r) => !r.evidence.includes(project.name)))
    return (
      "That combination isn’t documented for " +
      project.name +
      ". Its listed stack is " +
      project.stack.join(", ") +
      "."
    );
  if (project)
    return describe(
      project,
      /tech|tools|stack|libraries|framework|database|language|all skills/.test(
        q,
      ),
    );
  if (/what (is|was) (his |rudra.s )?(name|full name)/.test(q))
    return profile.name;
  if (facts.matched.length)
    return facts.matched
      .map(
        (r) =>
          "- **" +
          r.name +
          "** — " +
          (r.evidence.join(", ") ||
            "Listed in skills. No specific project is named."),
      )
      .join("\n");
  if (/tech|skill|stack|language|framework|database|tools/.test(q))
    return Object.entries(profile.skills)
      .map(([k, v]) => "- **" + k + "** — " + v.join(", "))
      .join("\n");
  if (/project|portfolio|built|build/.test(q))
    return (
      projects.map((p) => "- **" + p.name + "** — " + p.intro).join("\n\n") +
      "\n\nAsk about any project by name for details and links."
    );
  if (
    /about|introduce|who|where|location|based|summary|tell me|^hi\b|^hello\b|^hey\b/.test(
      q,
    )
  )
    return (
      profile.summary +
      "\n\n" +
      profile.achievements[0].title +
      " solved across LeetCode, GeeksforGeeks and Codeforces."
    );
  return "I couldn’t match that question to Rudra’s public profile. Try “What are his skills?”, “Explain CraftAI” or “What is his CGPA?”";
}
