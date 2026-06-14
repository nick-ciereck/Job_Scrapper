import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { getScraper } from "../src/lib/scrape-service";
import { launchPersistentBrowser } from "../src/scrapers/browser";

async function main() {
  const source = process.argv[2];

  if (!source) {
    console.error("Usage: npm run login -- <indeed|linkedin|dice>");
    process.exit(1);
  }

  const scraper = getScraper(source);
  if (!scraper) {
    console.error(`Unknown source: ${source}`);
    process.exit(1);
  }

  const context = await launchPersistentBrowser(source);
  const page = context.pages()[0] ?? (await context.newPage());
  await page.goto(scraper.loginUrl, { waitUntil: "domcontentloaded" });

  console.log(`Sign in to ${scraper.label} in the browser window.`);
  console.log("When you are done, return here and press Enter to save the session.");

  const rl = readline.createInterface({ input, output });
  await rl.question("");
  rl.close();

  await context.close();
  console.log(`Saved session to playwright/.profiles/${source}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
