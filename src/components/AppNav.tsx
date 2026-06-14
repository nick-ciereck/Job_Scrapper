import Link from "next/link";

const links = [
  { href: "/", label: "Search Jobs" },
  { href: "/scrape", label: "Scrape Control" },
];

export function AppNav() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-600">
            Job Scrapper
          </p>
          <p className="text-sm text-zinc-500">Find, track, and apply faster</p>
        </div>
        <nav className="flex gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
