# RETRO//FUTURE — Developer Portfolio

Full-stack TypeScript + React + Express portfolio with a protected `/admin` CMS and centralized configuration.

## Quick Start (Full-Stack Mode)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: create a `.env` file from `.env.example` and set `ADMIN_PASSCODE`.
   - If `ADMIN_PASSCODE` is omitted, `/admin` will prompt you to initialize your passcode once on first visit (stored hashed in `data/auth.json`).
3. Run in development:
   ```bash
   npm run dev
   ```
4. Build and run in production (Node 22+):
   ```bash
   npm run build
   npm start
   ```

## Hosting Notes (GitHub / Vercel / Node Hosts)

- **Full-Stack Node Hosting (Render, Railway, Fly.io, VPS, Cloud Run):** Runs `server.ts`, enabling `/admin` server authentication, live edits saved to `data/portfolio.json`, image uploads to `data/uploads/`, and the `/admin` contact inbox.
- **Static Frontend Hosting (Vercel static, Netlify, GitHub Pages):** Serves the compiled `dist/` frontend only. Because `server.ts` does not run on static hosts, `/admin` automatically detects static mode and lets you edit a local session draft and export JSON to update `src/data/defaultPortfolio.ts` in your repository.
