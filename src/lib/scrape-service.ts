import { JobSource } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { diceScraper } from "@/scrapers/dice";
import { indeedScraper } from "@/scrapers/indeed";
import { linkedinScraper } from "@/scrapers/linkedin";
import type { Scraper } from "@/scrapers/types";

const scrapers: Record<string, Scraper> = {
  indeed: indeedScraper,
  linkedin: linkedinScraper,
  dice: diceScraper,
};

const sourceMap: Record<string, JobSource> = {
  indeed: JobSource.INDEED,
  linkedin: JobSource.LINKEDIN,
  dice: JobSource.DICE,
};

export function getScraper(source: string): Scraper | undefined {
  return scrapers[source.toLowerCase()];
}

export function listScrapers(): Scraper[] {
  return Object.values(scrapers);
}

export type RunScrapeInput = {
  sources: string[];
  query: string;
  location: string;
};

export type RunScrapeResult = {
  source: string;
  status: "success" | "failed";
  jobsFound: number;
  message?: string;
};

export async function runScrape(input: RunScrapeInput): Promise<RunScrapeResult[]> {
  const results: RunScrapeResult[] = [];

  for (const sourceName of input.sources) {
    const scraper = getScraper(sourceName);
    const sourceEnum = sourceMap[sourceName.toLowerCase()];

    if (!scraper || !sourceEnum) {
      results.push({
        source: sourceName,
        status: "failed",
        jobsFound: 0,
        message: "Unknown scraper source",
      });
      continue;
    }

    const run = await prisma.scrapeRun.create({
      data: {
        source: sourceEnum,
        query: input.query,
        location: input.location,
        status: "RUNNING",
      },
    });

    try {
      const jobs = await scraper.scrape({
        query: input.query,
        location: input.location,
      });

      for (const job of jobs) {
        await prisma.job.upsert({
          where: {
            source_externalId: {
              source: sourceEnum,
              externalId: job.externalId,
            },
          },
          create: {
            externalId: job.externalId,
            source: sourceEnum,
            title: job.title,
            company: job.company,
            description: job.description,
            location: job.location,
            applyUrl: job.applyUrl,
            postedAt: job.postedAt,
          },
          update: {
            title: job.title,
            company: job.company,
            description: job.description,
            location: job.location,
            applyUrl: job.applyUrl,
            postedAt: job.postedAt,
            scrapedAt: new Date(),
          },
        });
      }

      await prisma.scrapeRun.update({
        where: { id: run.id },
        data: {
          status: "SUCCESS",
          jobsFound: jobs.length,
          finishedAt: new Date(),
          message: `Saved ${jobs.length} jobs`,
        },
      });

      results.push({
        source: sourceName,
        status: "success",
        jobsFound: jobs.length,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown scraping error";

      await prisma.scrapeRun.update({
        where: { id: run.id },
        data: {
          status: "FAILED",
          finishedAt: new Date(),
          message,
        },
      });

      results.push({
        source: sourceName,
        status: "failed",
        jobsFound: 0,
        message,
      });
    }
  }

  return results;
}
