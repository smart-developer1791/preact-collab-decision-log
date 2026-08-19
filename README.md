<div align="center">

# § Preact Collab Decision Log

**A collaborative architecture decision record workspace with Markdown, votes, review states, discussion, and linked decisions.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![Markdown](https://img.shields.io/badge/Markdown-Sanitized-2f7d61?style=for-the-badge&logo=markdown&logoColor=ffffff)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **Decision Index:** Searches architecture records and filters proposed, accepted, rejected, superseded, and personal views.
- **Complete ADR Context:** Preserves problem, decision, consequences, alternatives, owner, scope, and linked records.
- **Safe Markdown:** Renders rich decision text through Marked and sanitizes the result with DOMPurify.
- **Review Signals:** Supports, raises concern, or abstains with replacement semantics for the current reviewer.
- **Discussion Thread:** Adds timestamped reviewer comments beside the decision and vote distribution.
- **Proposal Workflow:** Validates a new record before adding it to the review queue.
- **Lifecycle Visibility:** Shows status, review balance, relationships, and superseding context without hiding rejected options.
- **Durable Mock State:** Persists local decisions, comments, and votes in IndexedDB and restores the bundled fixture.
- **Responsive Reading UI:** Keeps the record index visible on desktop and converts it to a document navigator on mobile.

## 🧱 Project Structure

```text
public/
|-- favicon.svg
`-- sample-decisions.json
src/
|-- app.tsx
|-- index.css
|-- main.tsx
|-- components/
|   |-- decision-detail.tsx
|   |-- decision-list.tsx
|   `-- markdown-content.tsx
|-- domain/
|   `-- decisions.ts
`-- services/
    `-- decision-store.ts
```

## 🛠️ Tech Stack

- Preact 10, TypeScript 6, Vite 8, and Tailwind CSS 4
- Marked, DOMPurify, Zod, nanoid, Preact Signals, Lucide icons, and date-fns
- IndexedDB persistence through `idb-keyval`

## 📦 Included Demo Data

`public/sample-decisions.json` supplies five synthetic ADRs covering proposed, accepted, rejected, and superseded states. Each fixture includes realistic context, alternatives, consequences, review opinions, discussion, ownership, scope, and linked decisions.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- Markdown output is sanitized before insertion, including bundled sample content.
- Voting replaces the current reviewer's previous vote instead of appending duplicates.
- Sanitization is defense in depth; production should also apply a restrictive content policy and sanitize on the server.
- Replace `src/services/decision-store.ts` with repository-backed ADR storage or a collaboration API while preserving the domain types.
- Add optimistic concurrency, immutable revisions, and stable reviewer identities before enabling simultaneous edits.
- Treat votes as review signals rather than automatic policy unless the organization has an explicit decision rule.
- Preserve links to superseded and rejected records so architectural history remains auditable.
- Desktop keeps the record index visible; mobile turns it into a horizontal document navigator.

## 🧪 Build & Checks

```bash
npm run format:check
npm run build
npm run preview
npm audit --omit=dev
```

## 🌐 Vercel Deployment

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
