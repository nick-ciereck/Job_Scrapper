"use client";

import { FormEvent, useEffect, useState } from "react";

type ScrapeRun = {
  id: string;
  source: string;
  status: string;
  query: string | null;
  location: string | null;
  jobsFound: number;
  message: string | null;
  startedAt: string;
  finishedAt: string | null;
};

const sources = [
  { id: "indeed", label: "Indeed", ready: true },
  { id: "linkedin", label: "LinkedIn", ready: false },
  { id: "dice", label: "Dice", ready: false },
];

export function ScrapeControlPanel() {
  const [query, setQuery] = useState("software engineer");
  const [location, setLocation] = useState("remote");
  const [selectedSources, setSelectedSources] = useState<string[]>(["indeed"]);
  const [runs, setRuns] = useState<ScrapeRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRuns() {
    const response = await fetch("/api/scrape/runs");
    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as { runs: ScrapeRun[] };
    setRuns(data.runs);
  }

  useEffect(() => {
    void loadRuns();
  }, []);

  function toggleSource(sourceId: string) {
    setSelectedSources((current) =>
      current.includes(sourceId)
        ? current.filter((value) => value !== sourceId)
        : [...current, sourceId],
    );
  }

  async function runScrape(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          location,
          sources: selectedSources,
        }),
      });

      const data = (await response.json()) as {
        results?: Array<{ source: string; status: string; jobsFound: number; message?: string }>;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Scrape failed");
      }

      const summary = (data.results ?? [])
        .map((result) => `${result.source}: ${result.status} (${result.jobsFound} jobs)`)
        .join(" · ");

      setMessage(summary || "Scrape finished");
      await loadRuns();
    } catch (scrapeError) {
      setError(
        scrapeError instanceof Error
          ? scrapeError.message
          : "Something went wrong while scraping",
      );
    } finally {
      setLoading(false);
    }
  }

  async function openLogin(source: string) {
    setError(null);
    setMessage(null);

    const response = await fetch("/api/scrape/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source }),
    });

    const data = (await response.json()) as { message?: string; error?: string };

    if (!response.ok) {
      setError(data.error ?? "Could not open login browser");
      return;
    }

    setMessage(data.message ?? "Login browser opened");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900">Scrape control</h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-500">
          Scraping runs as a separate job and stores results in Postgres. The search page reads from that cache, so browsing stays fast. Playwright launches a visible browser by default so you can watch what it does.
        </p>

        <form onSubmit={runScrape} className="mt-6 grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              Search query
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-blue-500 focus:ring-2"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              Location
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-blue-500 focus:ring-2"
              />
            </label>
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-700">Sources</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {sources.map((source) => (
                <label
                  key={source.id}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedSources.includes(source.id)}
                    onChange={() => toggleSource(source.id)}
                  />
                  <span>{source.label}</span>
                  {!source.ready ? (
                    <span className="text-xs text-amber-600">coming soon</span>
                  ) : null}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading || selectedSources.length === 0}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Scraping..." : "Run scrape now"}
            </button>
            {sources.map((source) => (
              <button
                key={source.id}
                type="button"
                onClick={() => openLogin(source.id)}
                className="rounded-xl border border-zinc-300 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Sign in to {source.label}
              </button>
            ))}
          </div>
        </form>
      </section>

      {message ? (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-zinc-900">Recent scrape runs</h2>
        </div>
        {runs.length === 0 ? (
          <p className="px-6 py-8 text-sm text-zinc-500">No scrape runs yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Source</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Query</th>
                  <th className="px-6 py-3 font-medium">Jobs</th>
                  <th className="px-6 py-3 font-medium">Started</th>
                  <th className="px-6 py-3 font-medium">Message</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-t border-zinc-100">
                    <td className="px-6 py-4">{run.source}</td>
                    <td className="px-6 py-4">{run.status}</td>
                    <td className="px-6 py-4">
                      {run.query ?? "—"}
                      {run.location ? ` · ${run.location}` : ""}
                    </td>
                    <td className="px-6 py-4">{run.jobsFound}</td>
                    <td className="px-6 py-4">
                      {new Date(run.startedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-zinc-600">{run.message ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
