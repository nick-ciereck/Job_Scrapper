import path from "node:path";
import type { BrowserContext } from "playwright";
import { chromium } from "playwright";

const profilesRoot = path.join(process.cwd(), "playwright", ".profiles");

export function isHeadless(): boolean {
  return process.env.SCRAPER_HEADLESS === "true";
}

export function getProfileDir(source: string): string {
  return path.join(profilesRoot, source);
}

export async function launchPersistentBrowser(
  source: string,
): Promise<BrowserContext> {
  return chromium.launchPersistentContext(getProfileDir(source), {
    headless: isHeadless(),
    viewport: { width: 1366, height: 900 },
    locale: "en-US",
  });
}

export async function dismissCommonPopups(page: import("playwright").Page) {
  const selectors = [
    'button:has-text("Accept")',
    'button:has-text("Accept all")',
    'button:has-text("Got it")',
    'button:has-text("Close")',
  ];

  for (const selector of selectors) {
    const button = page.locator(selector).first();
    if (await button.isVisible({ timeout: 1500 }).catch(() => false)) {
      await button.click().catch(() => undefined);
    }
  }
}
