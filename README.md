# Job Scrapper

A Next.js app that scrapes job listings from Indeed (LinkedIn and Dice coming next), stores them in Postgres, and gives you a fast search UI for applying and tracking progress toward 20 applications per day.

## Stack

- Next.js + React + TypeScript
- Playwright (visible browser by default)
- PostgreSQL + Prisma

## Setup

### 1. Install tools

You need Node.js, Git, and Docker Desktop (for Postgres). GitHub CLI is optional but recommended.

### 2. Install dependencies

```bash
npm install
npx playwright install chromium
```

### 3. Start Postgres

**Recommended on Windows (no Docker needed):**

```bash
npm run db:start
npm run db:push
```

This uses Prisma's built-in local Postgres server. The connection string is printed to the terminal — copy it into `.env` as `DATABASE_URL` if it differs from the example.

**Alternative with Docker** (requires WSL2 on Windows):

```bash
docker compose up -d
npm run db:migrate
```

If Docker shows "Virtualization support not detected", WSL is likely not installed. You can fix Docker later with `wsl --install` and a reboot, but you do not need Docker for this project.

### 5. Connect GitHub and create the repo

```bash
gh auth login
gh repo create Job_Scrapper --public --source=. --remote=origin --push
```

If the repo already exists on GitHub, use:

```bash
git remote add origin https://github.com/YOUR_USERNAME/Job_Scrapper.git
git push -u origin main
```

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Daily workflow

1. Go to **Scrape Control** and run a scrape once or twice per day.
2. Go to **Search Jobs** and filter by title/keywords and location.
3. Click **Apply** to open the job in a new tab.
4. Check **Applied** after you submit an application.

## Scraper sessions

Playwright saves browser sessions under `playwright/.profiles/<source>` so logins persist between runs.

Sign in from the UI or terminal:

```bash
npm run login -- indeed
```

## Scheduled scraping

Run this manually or schedule it with Windows Task Scheduler / cron:

```bash
npm run scrape
```

Environment variables control the default scrape:

- `SCRAPE_QUERY`
- `SCRAPE_LOCATION`
- `SCRAPE_SOURCES` (example: `indeed,linkedin,dice`)
- `SCRAPER_HEADLESS` (`false` by default so you can watch the browser)

## Current status

- Indeed scraper: implemented
- LinkedIn scraper: stub
- Dice scraper: stub
