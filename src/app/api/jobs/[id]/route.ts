import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as { applied?: boolean };

  if (typeof body.applied !== "boolean") {
    return NextResponse.json(
      { error: "Expected { applied: boolean }" },
      { status: 400 },
    );
  }

  const job = await prisma.job.update({
    where: { id },
    data: {
      applied: body.applied,
      appliedAt: body.applied ? new Date() : null,
    },
  });

  return NextResponse.json({ job });
}
