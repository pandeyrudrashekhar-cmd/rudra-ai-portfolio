<h1 align="center">Rudra AI</h1>

<p align="center">
  A conversational portfolio by <strong>Rudra Shekhar Pandey</strong>
</p>

<p align="center">
  <a href="https://rudra-ai-portfolio.vercel.app/"><strong>Open the portfolio ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://rudra-ai-portfolio.vercel.app/Rudra-Shekhar-Pandey.pdf">View résumé</a>
  &nbsp; · &nbsp;
  <a href="https://linkedin.com/in/rudra-shekhar-pandey-257108298">LinkedIn</a>
  &nbsp; · &nbsp;
  <a href="mailto:pandeyrudrashekhar@gmail.com">Email me</a>
</p>

[![Project cards for CareerPilot AI, CraftAI and Price Compare](rudra-ai/docs/projects.png)](https://rudra-ai-portfolio.vercel.app/#Projects)

**“Where have you used PostgreSQL?”**

In CareerPilot AI, I used PostgreSQL with pgvector to find relevant passages in a user’s documents. In CraftAI, I used it to save website projects and their version history.

I built Rudra AI so you can ask questions like this, follow up on an engineering decision and open the source code behind the answer.

## Try the portfolio

| Open | Try this |
| --- | --- |
| [Chat](https://rudra-ai-portfolio.vercel.app/) | Ask “Compare CareerPilot AI and CraftAI in a table.” Then ask “How does CareerPilot AI keep each user’s documents separate?” |
| [Explore roles](https://rudra-ai-portfolio.vercel.app/#Roles) | Select **Backend Developer** to see relevant work, compare requirements or ask a follow-up. |
| [Technical skills](https://rudra-ai-portfolio.vercel.app/#Skills) | Search for **FastAPI** or **pgvector** across 59 skills in eight categories. |

### What does a 67% match mean?

Open **Match a job** and select **Try an example**. The browser finds six requirements in the sample backend role. My projects demonstrate four of them, so the result is **4 ÷ 6 = 67%** after rounding.

| Requirement | Where I used it |
| --- | --- |
| Python | CareerPilot AI and Price Compare |
| FastAPI | CareerPilot AI |
| PostgreSQL | CareerPilot AI and CraftAI |
| REST APIs | CraftAI and Price Compare |
| AWS and Redis | No evidence in the public profile |

The score measures **skill coverage**. Each recognised term counts once. The report distinguishes project evidence from skills listed only in the profile. It does not measure proficiency or seniority.

<details>
<summary><strong>View the skill comparison and suggested interview questions</strong></summary>

![Skill coverage report showing four of six recognised skills, project evidence and interview questions](rudra-ai/docs/match.png)

</details>

## How it works

A single [public profile](rudra-ai/backend/profile.json) supplies the React app at build time and the FastAPI service at startup. The portfolio assistant uses that profile directly as context.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as FastAPI
    participant G as Groq
    alt Live chat
        B->>A: Question and recent messages
        A->>G: Public profile and conversation
        G-->>A: Streamed tokens
        A-->>B: Newline-delimited JSON
    else Job comparison
        B->>B: Match skills to project evidence locally
    end
```

- **Streaming chat** — [FastAPI](rudra-ai/backend/main.py) validates requests, limits usage and keeps the Groq key on the server. The [stream reader](rudra-ai/frontend/src/stream.ts) handles text split across network chunks.
- **Responsive answers** — The [Markdown renderer](rudra-ai/frontend/src/ChatReply.tsx) displays comparison tables as labelled rows on phones and limits clickable links to known profile destinations.
- **Local fallback** — If live chat is unavailable, the [keyword matcher](rudra-ai/frontend/src/knowledge.ts) answers supported questions under the **Local profile** label.

> **Privacy**
>
> Job descriptions entered in **Match a job** stay in the browser. Live chat sends the question and up to eight previous messages to the API, which forwards selected context to Groq. **Clear chat** removes the conversation saved in the current tab.

## Featured projects

| Project | Engineering focus | Links |
| --- | --- | --- |
| **CareerPilot AI** | Document retrieval, account isolation and cited answers | [Code](https://github.com/pandeyrudrashekhar-cmd/careerpilot-ai) · [Demo](https://careerpilot-ai-vercel.vercel.app/) |
| **CraftAI** | Live React previews, GitHub OAuth, version history and deployment | [Code](https://github.com/pandeyrudrashekhar-cmd/craftai) · [Demo](https://craftai-tau.vercel.app/) |
| **Price Compare** | Flask APIs and automated price collection across three shopping platforms | [Code](https://github.com/pandeyrudrashekhar-cmd/price-compare) |

## Run locally

Use Node.js 24 and npm. The frontend runs without an API key.

```bash
git clone https://github.com/pandeyrudrashekhar-cmd/rudra-ai-portfolio.git
cd rudra-ai-portfolio/rudra-ai
npm ci --prefix frontend
npm run dev --prefix frontend
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173).

<details>
<summary><strong>Enable live chat and run the tests</strong></summary>

Use Python 3.12. Open a second terminal in `rudra-ai`, create and activate a virtual environment, then install the backend dependencies.

```bash
python -m pip install -r backend/requirements.txt
```

1. Copy [backend/.env.example](rudra-ai/backend/.env.example) to `backend/.env`. Set `GROQ_API_KEY` there only.
2. Copy [frontend/.env.example](rudra-ai/frontend/.env.example) to `frontend/.env.local`. Keep `VITE_API_URL=http://127.0.0.1:8000` for local development.
3. Start the API below. Restart Vite in the first terminal so it loads the new settings.

```bash
python -m uvicorn main:app --app-dir backend --reload --port 8000
```

Run the checks from `rudra-ai` with the same environment active.

```bash
npm test --prefix frontend
npm run build --prefix frontend
python -m unittest discover -s backend
```

The frontend tests cover skill matching, follow-up questions, streamed replies and table rendering. The backend tests simulate Groq and require no live API key.

</details>

## Deployment

| Service | Host | Root directory |
| --- | --- | --- |
| React, TypeScript and Vite | Vercel | `rudra-ai` |
| Python, FastAPI and Groq | Render | `rudra-ai/backend` |

Vercel builds from `rudra-ai` so the frontend can import the shared profile. When the profile changes, redeploy both services.

---

**Rudra Shekhar Pandey** · B.Tech in Computer Science · Class of 2027 · Kolkata, India<br>
[GitHub](https://github.com/pandeyrudrashekhar-cmd) · [LinkedIn](https://linkedin.com/in/rudra-shekhar-pandey-257108298) · [Email](mailto:pandeyrudrashekhar@gmail.com)
