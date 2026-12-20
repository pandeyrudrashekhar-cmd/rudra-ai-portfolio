# Rudra AI

Rudra Shekhar Pandey’s interactive software engineering portfolio. Explore CareerPilot AI, CraftAI and Price Compare, ask about the work, and compare a role with the technical skills documented in the résumé.

![Selected projects](docs/projects.png)

## Try it

Open **OPEN-ME.html** in the extracted release for an offline preview. It embeds the public résumé, graphics, typeface and a local keyword-based Q&A mode. No API key is needed. The generated file is ignored by Git. For the hosted version follow [DEPLOY.md](DEPLOY.md).

- The shortcut row opens the résumé PDF, contact options, GitHub, skills, roles, About and LinkedIn. In browsers without a PDF viewer, the browser may download the document instead. The top-right résumé control downloads the PDF directly.
- **Contact** offers a pre-addressed email, a Gmail compose link, LinkedIn and a copyable email address. The visitor sends the message in their email app. The site does not collect or store contact form submissions.
- **Skills** shows 59 distinct skills in eight groups. Python belongs to two groups and appears once in the copied list. Domain knowledge for machine learning and data science is marked separately from verified project evidence.
- **Explore roles** supports Full Stack Developer, Frontend Developer, Backend Developer, AI Full Stack Developer, AI/ML Engineer and Data Scientist. Select a role in the site or chat, then ask for details or compare skills. The initial role comparison uses editable examples, not an employer’s job description. The backend excludes these example requirements from the model’s profile. Use **Edit description** to replace them with actual requirements.
- The Canvas particle surface responds to pointer movement. Use its pause button or your device’s reduced-motion setting.
- Ask a question, then try a follow-up. Enter sends, Shift + Enter inserts a line break. Copy, retry, stop, clear or print to PDF. Browser speech input and read-aloud depend on device support, permissions and installed voices. Voice services can send audio or text to a browser vendor.
- View the source and demos from project details. The project covers are original illustrations, not screenshots of the underlying apps.
- **Match a job** checks a pasted description in the browser, shows project evidence and lists possible interview questions. All matched terms count once, including terms only in the skills list. The percentage is coverage of recognised skills and domains. It includes self-reported knowledge, which is labelled separately. The dictionary can miss other requirements, ambiguous wording, negation and seniority. Never use the score as a hiring decision.

![Skill comparison example](docs/match.png)

## Run locally on Windows

Use Node.js 24, Python 3.12 and VS Code. Run these PowerShell commands from the folder containing this file. Start with the frontend alone if you only need to customise the design.

~~~powershell
npm.cmd ci --prefix frontend
npm.cmd run dev --prefix frontend
~~~

Open the address Vite prints, normally http://localhost:5173. Stop with Ctrl+C. To enable chat with Groq locally, use these commands once, before restarting Vite. Skip a copy command if you already created that file.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
~~~

Open backend/.env privately in your editor. Put your key after GROQ_API_KEY= and save. The frontend file contains only the public API base URL. Start both services in separate terminals at the repository root.

~~~powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
~~~

~~~powershell
npm.cmd run dev --prefix frontend
~~~

On macOS/Linux use python3.12 -m venv .venv, .venv/bin/python, cp and npm instead. Use forward slashes for paths. If port 5173 is occupied, add the exact new frontend origin to FRONTEND_URL in backend/.env and restart the API.

## How the application works

1. The Vite build imports backend/profile.json. The public site remains usable independently of Render. The JSON contains only public candidate facts.
2. In live mode the browser posts a question and up to eight prior messages to FastAPI. Pydantic validates the request. The server trims history, loads the profile into a separate system message and calls Groq. This is direct context, with no training or vector database.
3. The server streams newline-delimited JSON. The client incrementally decodes UTF-8, restricts generated links to public profile URLs, skips raw HTML and generated images, and falls back to a clearly labelled local answer on failure. Generated answers may still contain mistakes.
4. The chat stores up to 40 messages per tab in sessionStorage. Clear chat removes the saved messages. The server has no chat database. Chat content goes to the API and Groq in live mode. The **Match a job** field is separate and stays in memory locally. Do not paste confidential data into chat.
5. The backend caps questions at 1,500 characters, bodies at 64 KiB, requests per client address at six per minute and total calls at 90 per day per process. Limits reset after restart and do not replace provider billing controls. For larger deployments, add shared rate limiting, monitoring and abuse protection.

## Editing

| Content | File |
| --- | --- |
| Profile, links, skills, education, roles, project evidence and examples | backend/profile.json |
| Headshot | frontend/public/rudra.webp |
| Role panels, skill search, shortcuts and contact | frontend/src/Recruiter.tsx and recruiter.css |
| Public PDF | frontend/public/Rudra-Shekhar-Pandey.pdf |
| Introduction, navigation, availability, about text | frontend/src/main.tsx |
| Appearance and animation | frontend/src/styles.css and Orb.tsx |
| Project illustrations | frontend/src/Art.tsx |
| Local answers, skill aliases and comparison | frontend/src/knowledge.ts |
| Chat, speech, job matching and export | frontend/src/Assistant.tsx and Shared.tsx |
| API and system instructions | backend/main.py |

Update the JSON, matching page copy, keyword answers and public résumé together. Keep private details out of the repository. Rebuild both services after a profile change. To update the offline snapshot, run npm run offline --prefix frontend. Run the normal build again before locally serving dist in live mode.

## Checks

~~~powershell
npm.cmd test --prefix frontend
npm.cmd run build --prefix frontend
.\.venv\Scripts\python.exe -m unittest discover -s backend
~~~

Includes frontend logic tests, FastAPI tests with a simulated provider and a GitHub Actions workflow. For manual checks try a mobile viewport, the résumé download, a known project, a missing certification, a follow-up question, a provider outage and a job description containing both Python and AWS.

## HTTP interface

- GET /api/health reports ok and ai_configured. The second flag checks for a nonempty key only.
- GET /api/profile returns the public facts.
- POST /api/chat accepts JSON such as {"message":"How did CraftAI handle authentication?","history":[]} and streams text records followed by a done record. History entries contain role (user or assistant) and content. Invalid requests return 4xx. With no API key the API returns 503 and the UI uses local mode.

Frontend third-party notices are in frontend/public/THIRD-PARTY.txt.
