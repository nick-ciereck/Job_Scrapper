"use client";

import { FormEvent, useState } from "react";

type Job = {
  id: string;
  source: string;
  title: string;
  company: string | null;
  description: string;
  location: string;
  applyUrl: string;
  postedAt: string | null;
  applied: boolean;
};

export function JobSearchPanel() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function searchJobs(event?: FormEvent) {
    event?.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (location.trim()) params.set("location", location.trim());

      const response = await fetch(`/api/jobs?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to load jobs");
      }

      const data = (await response.json()) as { jobs: Job[] };
      setJobs(data.jobs);
    } catch (searchError) {
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Something went wrong while searching",
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleApplied(job: Job) {
    const response = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applied: !job.applied }),
    });

    if (!response.ok) {
      setError("Could not update applied status");
      return;
    }

    const data = (await response.json()) as { job: Job };
    setJobs((current) =>
      current.map((item) => (item.id === job.id ? data.job : item)),
    );
  }

  const appliedCount = jobs.filter((job) => job.applied).length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">Search cached jobs</h1>
            <p className="text-sm text-zinc-500">
              Search what is already in the database. Run a scrape from the Scrape Control tab first.
            </p>
          </div>
          <p className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            Goal: 20 applications per day
          </p>
        </div>

        <form
          onSubmit={searchJobs}
          className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
            Job title or keywords
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="software engineer"
              className="rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-blue-500 focus:ring-2"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
            Location
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="remote"
              className="rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-blue-500 focus:ring-2"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-auto rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </section>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-zinc-900">Results</h2>
          <p className="text-sm text-zinc-500">
            {jobs.length} jobs · {appliedCount} applied
          </p>
        </div>

        {jobs.length === 0 ? (
          <p className="px-6 py-10 text-sm text-zinc-500">
            No jobs yet. Press Search to load cached jobs, or run a scrape first.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Job Title</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Date Posted</th>
                  <th className="px-6 py-3 font-medium">Apply</th>
                  <th className="px-6 py-3 font-medium">Applied</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="border-t border-zinc-100 align-top">
                    <td className="px-6 py-4">
                      <p className="font-medium text-zinc-900">{job.title}</p>
                      <p className="mt-1 text-xs uppercase tracking-wide text-zinc-400">
                        {job.source}
                        {job.company ? ` · ${job.company}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">{job.location}</p>
                    </td>
                    <td className="max-w-md px-6 py-4 text-zinc-600">
                      {job.description}
                    </td>
                    <td className="px-6 py-4 text-zinc-600">
                      {job.postedAt
                        ? new Date(job.postedAt).toLocaleDateString()
                        : "Unknown"}
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700"
                      >
                        Apply
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={job.applied}
                          onChange={() => toggleApplied(job)}
                          className="h-4 w-4 rounded border-zinc-300"
                        />
                        <span className="text-zinc-600">
                          {job.applied ? "Applied" : "Not yet"}
                        </span>
                      </label>
                    </td>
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
