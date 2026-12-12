# THAKAA (ذكاء), free version

An AI study companion that helps students understand instead of memorize: AI tutor chat, smart summaries,
quizzes, study planner, document library and performance tracking. English and Arabic (RTL).

## 👀 Try it
- **Live demo (no install):** https://w3d8.github.io/THAKAA/ — works on phone and computer.
- **On your computer:** click **Code → Download ZIP**, extract it, and open `index.html` in your browser.
- The AI features connect through the project's free server, so visitors don't need an API key. Your documents and chats stay in your browser.


This version needs no server and no paid API. It is plain HTML, CSS and JavaScript, and the AI part uses
Google Gemini's free tier. Free quotas and model names are set by Google and can change.

## Files

| File | What it is |
| --- | --- |
| `index.html` | App markup |
| `style.css` | Styles (dark/light theme, RTL, responsive) |
| `app.js` | App logic |
| `config.js` | Optional setting: address of your free proxy (see below) |
| `worker.js` | Optional free Cloudflare Worker, so visitors need no key |

## 1. Publish it free (GitHub Pages)

1. Create a GitHub repository and upload all the files in this folder.
2. In the repository open **Settings > Pages**, choose the `main` branch and the root folder, then **Save**.
3. After a minute GitHub shows your site address. Send it to anyone.

(Netlify Drop or Cloudflare Pages work the same way: drag the folder in.)

## 2. Turn on the AI (choose one)

**Option A: each person uses their own free key (no setup for you).**
Each user opens **Settings**, pastes a free key from https://aistudio.google.com/apikey, and the AI works.
The key is saved only in their own browser, and the free quota is theirs.

**Option B: you set up a free proxy once, and nobody needs a key.**
1. Make a free account at cloudflare.com, then **Workers & Pages > Create > Worker**.
2. Paste the contents of `worker.js`, and deploy.
3. In the Worker's **Settings > Variables and Secrets**, add a **Secret** named `GEMINI_API_KEY` with your key
   from https://aistudio.google.com/apikey. Do not add the key as a plain-text variable or put it in GitHub.
   Optionally add a plain-text variable `ALLOWED_ORIGIN` containing only your website origin
   (for example, `https://your-site.pages.dev`, with no path or trailing slash).
4. Deploy the updated `worker.js` from this project to the same Worker. The Worker supports
   `gemini-3.5-flash` (default) and `gemini-3.5-flash-lite`.
5. Confirm `config.js` contains your actual Worker URL:
   `window.THAKAA_PROXY = "https://your-worker.workers.dev";`
6. Upload the updated website files to GitHub. The browser-side model setting automatically
   migrates older saved model IDs to `gemini-3.5-flash`.

With Option B everyone shares your free quota. When it runs out, students see a friendly coffee-break message
and can try again later.

## Data

Documents, plans, chats, quiz history and settings are saved in each student's own browser
(IndexedDB and localStorage). There are no accounts and nothing is stored on a server.


## Repair notes (Gemini connection)

The frontend sends requests to the Worker URL in `config.js`; the Worker reads the secret
from `env.GEMINI_API_KEY` and forwards the request to Google's `streamGenerateContent` endpoint.
The API key is never included in frontend requests or project files.

If you already deployed the old Worker, updating the GitHub repository alone does **not**
update that Worker. Deploy the new `worker.js` separately in Cloudflare. Keep the existing
`GEMINI_API_KEY` Secret on that same Worker.

After deploying both sides, open the website, go to Settings, and select **Test connection**.
A successful test means the Worker reached Gemini and received a response. If it fails,
the app now reports the upstream HTTP status and Gemini's error message where available.
