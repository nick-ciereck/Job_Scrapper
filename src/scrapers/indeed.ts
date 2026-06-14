import { dismissCommonPopups, launchPersistentBrowser } from "./browser";
import type { ScrapeOptions, ScrapedJob, Scraper } from "./types";

function parseRelativeDate(label: string): Date | undefined {
  const normalized = label.trim().toLowerCase();
  const now = new Date();

  if (normalized.includes("just posted") || normalized.includes("today")) {
    return now;
  }

  const match = normalized.match(/(\d+)\s+(minute|hour|day|week|month)s?\s+ago/);
  if (!match) {
    return undefined;
  }

  const amount = Number.parseInt(match[1], 10);
  const unit = match[2];
  const result = new Date(now);

  switch (unit) {
    case "minute":
      result.setMinutes(result.getMinutes() - amount);
      break;
    case "hour":
      result.setHours(result.getHours() - amount);
      break;
    case "day":
      result.setDate(result.getDate() - amount);
      break;
    case "week":
      result.setDate(result.getDate() - amount * 7);
      break;
    case "month":
      result.setMonth(result.getMonth() - amount);
      break;
  }

  return result;
}

async function scrapeIndeed(options: ScrapeOptions): Promise<ScrapedJob[]> {
  const context = await launchPersistentBrowser("indeed");
  const page = context.pages()[0] ?? (await context.newPage());

  try {
    const searchUrl = new URL("https://www.indeed.com/jobs");
    searchUrl.searchParams.set("q", options.query);
    searchUrl.searchParams.set("l", options.location);

    await page.goto(searchUrl.toString(), {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    await dismissCommonPopups(page);
    await page.waitForTimeout(2000);

    const cards = page.locator(".job_seen_beacon, .resultContent, .cardOutline");
    await cards.first().waitFor({ state: "visible", timeout: 30_000 }).catch(() => undefined);

    const cardCount = await cards.count();
    const jobs: ScrapedJob[] = [];

    for (let index = 0; index < Math.min(cardCount, 25); index += 1) {
      const card = cards.nth(index);
      const titleLink = card.locator("h2.jobTitle a, a.jcs-JobTitle, h2 a").first();
      const title = (await titleLink.textContent())?.trim();
      const href = await titleLink.getAttribute("href");

      if (!title || !href) {
        continue;
      }

      const applyUrl = href.startsWith("http")
        ? href
        : new URL(href, "https://www.indeed.com").toString();

      const externalId =
        applyUrl.match(/jk=([^&]+)/)?.[1] ??
        applyUrl.match(/viewjob\?jk=([^&]+)/)?.[1] ??
        `${title}-${index}`;

      const company =
        (await card
          .locator('[data-testid="company-name"], .companyName, .company')
          .first()
          .textContent())?.trim() ?? undefined;

      const location =
        (await card
          .locator('[data-testid="text-location"], .companyLocation, .location')
          .first()
          .textContent())?.trim() ?? options.location;

      const snippet =
        (await card.locator(".job-snippet, .underShelfFooter, .metadata").first().textContent())?.trim() ??
        "";

      const postedLabel =
        (await card.locator('[data-testid="myJobsStateDate"], .date, .underShelfFooter').first().textContent())?.trim() ??
        "";

      jobs.push({
        externalId,
        title,
        company,
        description: snippet || `${title} at ${company ?? "Unknown company"}`,
        location,
        applyUrl,
        postedAt: parseRelativeDate(postedLabel),
      });
    }

    return jobs;
  } finally {
    await context.close();
  }
}

export const indeedScraper: Scraper = {
  source: "indeed",
  label: "Indeed",
  loginUrl: "https://secure.indeed.com/account/login",
  scrape: scrapeIndeed,
};
