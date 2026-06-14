import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const location = request.nextUrl.searchParams.get("location")?.trim() ?? "";

  const jobs = await prisma.job.findMany({
    where: {
      AND: [
        query
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { description: { contains: query, mode: "insensitive" } },
                { company: { contains: query, mode: "insensitive" } },
              ],
            }
          : {},
        location
          ? { location: { contains: location, mode: "insensitive" } }
          : {},
      ],
    },
    orderBy: [{ applied: "asc" }, { postedAt: "desc" }, { scrapedAt: "desc" }],
    take: 200,
  });

  return NextResponse.json({ jobs });
}
