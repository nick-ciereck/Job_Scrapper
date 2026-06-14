import { NextRequest, NextResponse } from "next/server";
import { runScrape } from "@/lib/scrape-service";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    sources?: string[];
    query?: string;
    location?: string;
  };

  const sources =
    body.sources ??
    (process.env.SCRAPE_SOURCES ?? "indeed").split(",").map((value) => value.trim());

  const query = body.query ?? process.env.SCRAPE_QUERY ?? "software engineer";
  const location = body.location ?? process.env.SCRAPE_LOCATION ?? "remote";

  const results = await runScrape({ sources, query, location });

  return NextResponse.json({ results });
}
