import type { ScrapeOptions, ScrapedJob, Scraper } from "./types";

async function notImplemented(
  source: string,
  _options: ScrapeOptions,
): Promise<ScrapedJob[]> {
  throw new Error(
    `${source} scraper is not implemented yet. Indeed is ready to use first.`,
  );
}

export const linkedinScraper: Scraper = {
  source: "linkedin",
  label: "LinkedIn",
  loginUrl: "https://www.linkedin.com/login",
  scrape: (options) => notImplemented("LinkedIn", options),
};
