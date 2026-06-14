import type { ScrapeOptions, ScrapedJob, Scraper } from "./types";

async function notImplemented(
  source: string,
  _options: ScrapeOptions,
): Promise<ScrapedJob[]> {
  throw new Error(
    `${source} scraper is not implemented yet. Indeed is ready to use first.`,
  );
}

export const diceScraper: Scraper = {
  source: "dice",
  label: "Dice",
  loginUrl: "https://www.dice.com/dashboard/login",
  scrape: (options) => notImplemented("Dice", options),
};
