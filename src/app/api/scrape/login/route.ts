import { spawn } from "node:child_process";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getScraper } from "@/lib/scrape-service";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { source?: string };

  if (!body.source) {
    return NextResponse.json({ error: "source is required" }, { status: 400 });
  }

  const scraper = getScraper(body.source);
  if (!scraper) {
    return NextResponse.json({ error: "Unknown source" }, { status: 400 });
  }

  const scriptPath = path.join(process.cwd(), "scripts", "login.ts");
  const child = spawn("npx", ["tsx", scriptPath, body.source], {
    detached: true,
    stdio: "ignore",
    shell: process.platform === "win32",
  });

  child.unref();

  return NextResponse.json({
    message: `Opened ${scraper.label} login in a visible browser. Sign in there, then press Enter in the terminal process if prompted.`,
  });
}
