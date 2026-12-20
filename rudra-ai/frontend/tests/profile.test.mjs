import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, matchSkills } from "../src/knowledge.ts";
import { payload, readStream } from "../src/stream.ts";
import p from "../../backend/profile.json" with { type: "json" };

test("strict keyword boundaries and aliases", () => {
  assert.deepEqual(
    matchSkills("JavaScript, JS, react.js, NodeJS, C++, GitHub").rows.map(
      (x) => x.name,
    ),
    ["JavaScript", "React.js", "Node.js", "C++", "GitHub"],
  );
  assert.equal(matchSkills("React Native and C#").score, 0);
  assert.equal(matchSkills("A dedicated colleague").score, null);
  assert.equal(
    matchSkills("Python FastAPI PostgreSQL REST APIs AWS Redis").score,
    67,
  );
  assert.deepEqual(matchSkills("MongoDB").matched[0].evidence, []);
  assert.equal(matchSkills("Postgres").matched[0].evidence.length, 2);
});
test("all project skills and links map back to the profile", () => {
  for (const project of p.projects) {
    for (const skill of project.stack)
      assert.ok(
        matchSkills(skill).matched.some((r) =>
          r.evidence.includes(project.name),
        ),
        skill,
      );
    assert.ok(answer(project.name, []).includes(project.github));
  }
});
test("follow-ups distinguish projects from general questions", () => {
  const h = [{ role: "user", content: "Tell me about CraftAI" }];
  assert.match(answer("What database did it use?", h), /PostgreSQL/);
  assert.match(answer("What is your tech stack?", h), /Languages/);
  assert.match(answer("What language does he know?", []), /C\+\+/);
  assert.match(
    answer("How did it use Kubernetes?", h),
    /no supporting evidence/,
  );
  assert.match(answer("Did CraftAI use FastAPI?", []), /isn’t documented/);
});
test("no fabricated credentials", () => {
  assert.match(answer("What is his phone number?", []), /isn’t available/);
  assert.match(answer("internship at Google?", []), /doesn’t list/);
  assert.match(answer("Which was the hardest project?", []), /isn’t available/);
  assert.match(answer("education", []), /83.8%/);
  assert.match(answer("his CGPA?", []), /7.2/);
});
test("stream tolerates split UTF-8 and multiple chunks", async () => {
  const b = new TextEncoder().encode(
    '{"text":"Hi 🧑"}\n{"text":"!"}\n{"done":true}\n',
  );
  const response = new Response(
    new ReadableStream({
      start(c) {
        for (const byte of b) c.enqueue(Uint8Array.of(byte));
        c.close();
      },
    }),
    { headers: { "Content-Type": "application/x-ndjson" } },
  );
  const updates = [];
  assert.equal(await readStream(response, (x) => updates.push(x)), "Hi 🧑!");
  assert.deepEqual(updates, ["Hi 🧑", "Hi 🧑!"]);
});
test("never accept truncated streams", async () => {
  await assert.rejects(() =>
    readStream(
      new Response('{"text":"hello"}\n', {
        headers: { "Content-Type": "application/x-ndjson" },
      }),
      () => {},
    ),
  );
});
test("outgoing chat excludes local metadata and limits history", () => {
  const m = { role: "assistant", source: "Profile", content: "ok" };
  assert.deepEqual(payload("why", [m, { ...m, source: "Stopped" }]).history, [
    { role: "assistant", content: "ok" },
  ]);
  assert.equal(payload("why", Array(50).fill(m)).history.length, 8);
});

import {
  skills,
  rolePrompt,
  identifyRole,
  roleRequirements,
  mailFor,
} from "../src/knowledge.ts";
test("skills catalogue contains exactly the supplied 59 unique skills across eight groups", () => {
  assert.equal(skills.length, 59);
  assert.equal(Object.keys(p.skills).length, 8);
  for (const skill of skills)
    assert.equal(matchSkills(skill).matched[0]?.name, skill);
  const result = matchSkills(
    "GitHub OAuth, OAuth, GitHub, LLM integration, LLMs, RAG, DSA, DBMS, OOP, AI, Groq API, ONNX, AI-powered automation",
  );
  assert.equal(result.matched.length, 13);
  assert.equal(result.score, 100);
});
test("role questions distinguish six pathways and never count example-only tools as demonstrated", () => {
  assert.equal(p.roles.length, 6);
  for (const r of p.roles) {
    assert.equal(identifyRole(rolePrompt(r)).id, r.id);
    const comparison = matchSkills(roleRequirements(r));
    assert.equal(
      comparison.rows.length,
      r.example_requirements.length,
      r.title,
    );
    assert.ok(comparison.missing.length);
    assert.ok(answer(rolePrompt(r), []).includes(r.evidence));
    assert.ok(answer("Which roles fit Rudra?", []).includes(r.title));
    assert.ok(decodeURIComponent(mailFor(r)).includes(r.title));
    assert.ok(
      answer("Any questions for this role in the interview?", [
        { role: "user", content: r.title },
      ]).includes(r.question),
    );
  }
  assert.match(
    answer("AI/ML role requiring Python and PyTorch", []),
    /No résumé evidence for\*\* PyTorch/,
  );
  assert.equal(
    matchSkills("Docker, Pandas, LangChain, TensorFlow, PyTorch").score,
    0,
  );
  assert.equal(
    matchSkills("Machine learning and data science").matched.filter(
      (m) => m.domain,
    ).length,
    2,
  );
});
test("offline contact and recruiter shortcuts", () => {
  assert.ok(answer("What is your email address?", []).includes(p.email));
  assert.ok(answer("Show me his GitHub", []).includes(p.links.GitHub));
  assert.ok(answer("Can I view his resume?", []).includes("Résumé.pdf"));
  assert.ok(
    answer("Show all skills", []).includes("User-Specific Data Access"),
  );
  assert.match(
    answer("How many years of experience in backend?", []),
    /no formal employment/,
  );
});

test("short recruiter answers use evidence and include details only on request", () => {
  const role = answer(
    "Can Rudra be considered for an AI/ML Engineer position?",
    [],
  );
  assert.match(role, /ONNX/);
  assert.doesNotMatch(role, /Interview question|Gaps|employment/);
  assert.doesNotMatch(answer("Why hire Rudra?", []), /employment|Gaps/);
  assert.match(
    answer("What is his degree?", []),
    /B.Tech in Computer Science\*\*/,
  );
  assert.match(answer("Explain CareerPilot AI", []), /Key technologies/);
  assert.match(answer("CareerPilot AI full tech stack", []), /pgvector/);
  assert.doesNotMatch(answer("What are his strongest projects?", []), /\|/);
  const comparison = answer(
    "Compare CareerPilot AI and CraftAI in a table",
    [],
  );
  assert.match(comparison, /\| \*\*CraftAI\*\*/);
  assert.doesNotMatch(comparison, /Price Compare/);
});
