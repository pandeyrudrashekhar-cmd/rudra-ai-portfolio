# Deploy Rudra AI from Windows

Use one GitHub repository for both services. Vercel builds the React site. Render runs the private-key portion of the app. You can publish the frontend first and enable Groq later.

## 1. Put the source on GitHub

1. Right-click the downloaded ZIP and select **Extract All**. Open the extracted folder containing **vercel.json** and **backend** in VS Code.
2. On [GitHub](https://github.com/new) create a new empty repository named **rudra-ai-portfolio**. A private repository is fine if the hosting services have access. Leave the README, .gitignore and licence checkboxes off.
3. Install [Git for Windows](https://git-scm.com/download/win) if needed. Restart VS Code. Open **Terminal → New Terminal** in the project root. Use the following PowerShell commands. If you created the repository under another account or name, use its HTTPS URL instead.

~~~powershell
git init
git add .
git status --short
~~~

The list should include backend/profile.json, backend/main.py, frontend/package.json, frontend/package-lock.json, vercel.json and render.yaml. Files ending in .env.example are safe blank templates. Stop if you see a real .env file, any API key or private document. OPEN-ME.html is a generated preview and is intentionally ignored.

~~~powershell
git commit -m "Build Rudra AI portfolio"
git branch -M main
git remote add origin https://github.com/pandeyrudrashekhar-cmd/rudra-ai-portfolio.git
git push -u origin main
~~~

If Git asks for your identity, set your name and GitHub email using git config user.name and git config user.email, then repeat the commit. Complete the browser login if prompted. Refresh the repository and check that frontend and backend are visible at the top level.

## 2. Deploy the frontend on Vercel

1. Sign in at [Vercel](https://vercel.com/new) with GitHub. Import rudra-ai-portfolio.
2. Keep **Root Directory** at the repository root (./). The frontend imports backend/profile.json during the build. Selecting only the frontend folder can break this import.
3. Use **Other** if asked for a framework and select Node.js **24.x**. Leave the default commands alone. The root vercel.json sets them as shown below.

| Setting | Value |
| --- | --- |
| Install command | npm ci --prefix frontend |
| Build command | npm run build --prefix frontend |
| Output directory | frontend/dist |

4. Leave the environment variables blank for this first deployment. Click **Deploy**.
5. Open the production domain, for example https://your-project.vercel.app. Copy the actual production origin including https:// and no final slash. Do not use a dashboard address or a temporary branch preview URL.
6. Check Projects, Résumé and Match a job. Chat should display **Local profile** at this point.

## 3. Create your Groq key

Open [Groq API Keys](https://console.groq.com/keys) and create a key for this app. Store it in a password manager. Paste it only in the backend environment settings or your private backend/.env file. Never use a VITE_ prefix for secrets. Never send the key to anyone. Check model availability and quotas in your account.

## 4. Deploy FastAPI on Render

Open [Render](https://dashboard.render.com/) and choose **New → Web Service**. Connect the same GitHub repository. If Render asks for access, select only the intended repository.

| Setting | Value |
| --- | --- |
| Name | Choose an available name such as rudra-ai-api |
| Branch | main |
| Root directory | backend |
| Runtime | Python 3 |
| Build command | pip install -r requirements.txt |
| Start command | uvicorn main:app --host 0.0.0.0 --port $PORT |
| Health check path | /api/health |

Choose a free instance if offered and suitable. Review billing before accepting any paid plan. Add these environment variables on **Render** before deploying.

| Variable | Value |
| --- | --- |
| PYTHON_VERSION | 3.12.11 |
| GROQ_API_KEY | Your private key from step 3 |
| GROQ_MODEL | openai/gpt-oss-20b |
| FRONTEND_URL | Your exact Vercel production origin from step 2 |

Deploy. Copy the public Render URL. Visit that URL followed by /api/health. You should see {"ok":true,"ai_configured":true}. This confirms a key was supplied. The first successful chat verifies the key works. The bare API domain returning 404 is expected.

Alternatively, use Render’s Blueprint workflow with the included render.yaml and supply the two requested values. Use one method only.

## 5. Connect Vercel to Render

1. Open the Vercel project settings and find **Environment Variables**.
2. Add **VITE_API_URL** for Production. Set its value to the public Render origin, e.g. https://your-service.onrender.com. Exclude /api and /api/chat. No API key belongs here.
3. Save. Go to **Deployments** and redeploy the production build. Vite reads this value at build time.
4. Open the production site and ask “What did Rudra use for retrieval in CareerPilot AI?” When a reply shows **Groq**, live mode is active. Ask “How did he isolate user data?” to check follow-up context. Compare responses with the résumé before sharing the link.

## 6. Check before sharing

- Test on a phone and in a private browser window. Check both themes and the contact email.
- Use the Résumé.pdf shortcut to preview the public version. Check the Contact, Skills and LinkedIn shortcuts.
- In Explore roles, try AI Full Stack Developer, then Match skills. Replace the example using Edit description. Check that Contact Rudra opens a draft for the selected role.
- Download the résumé. Confirm personal details and follow each GitHub and live demo link in a signed-out session. A private repository may return 404 to a recruiter.
- Paste the example job. Four of its six recognised skills should match, giving 67%.
- Ask about an unlisted certification. The answer should acknowledge missing evidence.
- Share the Vercel production URL with recruiters. You can add it to your GitHub repository’s About panel and README after it exists.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No live AI, only Local profile | Check VITE_API_URL on Vercel and redeploy. Check the health endpoint, Groq key, model access and quotas. |
| First question falls back | A sleeping Render service can take longer than the 30-second browser timeout. Open the health endpoint, wait until it responds and retry. The rest of the portfolio works without it. |
| Browser reports CORS or 403 | FRONTEND_URL must match the current site origin exactly. Separate multiple trusted origins with commas. Restart Render after changing this. |
| 429 response | Wait for the rate limit to reset. Both the app and Groq can limit requests. |
| Build cannot find profile.json | Check that the GitHub root contains backend and frontend. Leave the Vercel root at ./ and use the included vercel.json. |
| Voice or clipboard missing | Try an HTTPS page in Chrome or Edge. Check browser permissions. Typing always works. |
| New custom domain | Add its full origin to FRONTEND_URL on Render and restart the service. |
| Leaked API key | Immediately revoke it on Groq, issue a replacement, update Render and remove any exposed copies. |

## Updates

Edit files in VS Code and rerun the checks in README.md. Commit the changed source files and push to main. Check both deployments when profile.json changes. The local HTML preview is regenerated separately.

## Reference documentation

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Render FastAPI deployment](https://render.com/docs/deploy-fastapi)
- [Render free service limits](https://render.com/docs/free)
- [Groq model details](https://console.groq.com/docs/model/openai/gpt-oss-20b)
- [Groq rate limits](https://console.groq.com/docs/rate-limits)
