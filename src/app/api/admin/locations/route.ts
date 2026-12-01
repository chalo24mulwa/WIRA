import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { countySchema, constituencySchema, townSchema, neighbourhoodSchema } from "@/lib/validators";
import { logAdminAction } from "@/lib/audit-log";
import { slugify } from "@/lib/slug";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const counties = await prisma.county.findMany({
      orderBy: { name: "asc" },
      include: {
        constituencies: {
          orderBy: { name: "asc" },
          include: { _count: { select: { towns: true } } },
        },
        towns: {
          orderBy: { name: "asc" },
          include: {
            neighbourhoods: { orderBy: { name: "asc" } },
            _count: { select: { professionalProfiles: true } },
          },
        },
        _count: { select: { professionalProfiles: true } },
      },
    });
    return NextResponse.json({ counties });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("ADMIN");
    const body = await request.json().catch(() => null);
    const level = body?.level;

    if (level === "county") {
      const parsed = countySchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      if (await prisma.county.findUnique({ where: { slug } })) {
        throw new ApiError("A county with this name already exists.");
      }
      const created = await prisma.county.create({
        data: { name: parsed.data.name, slug, latitude: parsed.data.latitude, longitude: parsed.data.longitude },
      });
      await logAdminAction(session.userId, "COUNTY_CREATED", "County", created.id, { name: created.name });
      return NextResponse.json({ county: created });
    }

    if (level === "constituency") {
      const parsed = constituencySchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      const existing = await prisma.constituency.findUnique({
        where: { countyId_slug: { countyId: parsed.data.countyId, slug } },
      });
      if (existing) throw new ApiError("A constituency with this name already exists in that county.");
      const created = await prisma.constituency.create({
        data: { countyId: parsed.data.countyId, name: parsed.data.name, slug },
      });
      await logAdminAction(session.userId, "CONSTITUENCY_CREATED", "Constituency", created.id, { name: created.name });
      return NextResponse.json({ constituency: created });
    }

    if (level === "town") {
      const parsed = townSchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      const existing = await prisma.town.findUnique({
        where: { countyId_slug: { countyId: parsed.data.countyId, slug } },
      });
      if (existing) throw new ApiError("A town with this name already exists in that county.");
      const created = await prisma.town.create({
        data: {
          countyId: parsed.data.countyId,
          constituencyId: parsed.data.constituencyId || null,
          name: parsed.data.name,
          slug,
          latitude: parsed.data.latitude,
          longitude: parsed.data.longitude,
        },
      });
      await logAdminAction(session.userId, "TOWN_CREATED", "Town", created.id, { name: created.name });
      return NextResponse.json({ town: created });
    }

    if (level === "neighbourhood") {
      const parsed = neighbourhoodSchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      const existing = await prisma.neighbourhood.findUnique({
        where: { townId_slug: { townId: parsed.data.townId, slug } },
      });
      if (existing) throw new ApiError("A neighbourhood with this name already exists in that town.");
      const created = await prisma.neighbourhood.create({
        data: {
          townId: parsed.data.townId,
          name: parsed.data.name,
          slug,
          latitude: parsed.data.latitude,
          longitude: parsed.data.longitude,
        },
      });
      await logAdminAction(session.userId, "NEIGHBOURHOOD_CREATED", "Neighbourhood", created.id, { name: created.name });
      return NextResponse.json({ neighbourhood: created });
    }

    throw new ApiError("Unknown location level.");
  } catch (error) {
    return handleApiError(error);
  }
}
