export type ScrapedJob = {
  externalId: string;
  title: string;
  company?: string;
  description: string;
  location: string;
  applyUrl: string;
  postedAt?: Date;
};

export type ScrapeOptions = {
  query: string;
  location: string;
};

export type Scraper = {
  source: "indeed" | "linkedin" | "dice";
  label: string;
  scrape: (options: ScrapeOptions) => Promise<ScrapedJob[]>;
  loginUrl: string;
};
