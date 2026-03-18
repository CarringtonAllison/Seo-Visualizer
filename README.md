# SEO Meta Tag Analyzer

A web app that instantly fetches, analyzes, and scores any website's SEO meta tags — then shows you exactly how it will appear on Google, Twitter/X, and Facebook.

---

## What It Does

Paste any URL and get back:

- **Overall SEO Score** — a 0–100 score across four categories
- **Detailed Breakdown** — tag-by-tag analysis with actionable feedback for each issue
- **Visual Previews** — see exactly how your page looks as a Google search result, a Twitter/X card, and a Facebook link preview
- **Raw Meta Tags** — a full dump of every meta tag extracted from the page source

### Scoring Categories

| Category | What's Checked |
|---|---|
| Basic SEO | Title tag, meta description, canonical URL, robots tag |
| Open Graph | og:title, og:description, og:image, og:url, og:type |
| Twitter Cards | twitter:card, twitter:title, twitter:description, twitter:image |
| Technical | Viewport tag, charset, language attribute, favicon |

---

## How to Use

1. Open the app
2. Type or paste a website URL into the input field (e.g. `yourwebsite.com`)
3. Click **Analyze URL**
4. Review your score, read the feedback, and switch between the Google / Twitter / Facebook preview tabs

---

## Tech Stack

- **Frontend** — React + Vite + Tailwind CSS + shadcn/ui
- **Backend** — Node.js + Express
- **HTML Fetching** — Node's built-in `https` module (server-side, no CORS issues)
- **HTML Parsing** — `node-html-parser`
- **API** — REST with an OpenAPI spec and auto-generated TypeScript client

---

## Running Locally

This project uses [pnpm workspaces](https://pnpm.io/workspaces).

```bash
# Install dependencies
pnpm install

# Start the API server
pnpm --filter @workspace/api-server run dev

# Start the frontend
pnpm --filter @workspace/seo-analyzer run dev
```

The frontend runs on `http://localhost:5173` and the API on `http://localhost:8080`.

---

## Project Structure

```
artifacts/
  api-server/       # Express backend — fetches URLs, parses HTML, scores SEO
  seo-analyzer/     # React frontend — form, score ring, previews, breakdown
lib/
  api-spec/         # OpenAPI spec (openapi.yaml)
  api-client-react/ # Auto-generated TypeScript API client + React Query hooks
```
