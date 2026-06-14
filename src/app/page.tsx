import { AppNav } from "@/components/AppNav";
import { JobSearchPanel } from "@/components/JobSearchPanel";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <AppNav />
      <JobSearchPanel />
    </div>
  );
}
