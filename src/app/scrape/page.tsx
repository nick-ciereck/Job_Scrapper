import { AppNav } from "@/components/AppNav";
import { ScrapeControlPanel } from "@/components/ScrapeControlPanel";

export default function ScrapePage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <AppNav />
      <ScrapeControlPanel />
    </div>
  );
}
