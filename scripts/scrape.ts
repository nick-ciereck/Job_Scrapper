import { runScrape } from "../src/lib/scrape-service";

async function main() {
  const sources = (process.env.SCRAPE_SOURCES ?? "indeed")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const query = process.env.SCRAPE_QUERY ?? "software engineer";
  const location = process.env.SCRAPE_LOCATION ?? "remote";

  console.log(`Running scrape for ${sources.join(", ")}...`);
  const results = await runScrape({ sources, query, location });
  console.log(JSON.stringify(results, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
