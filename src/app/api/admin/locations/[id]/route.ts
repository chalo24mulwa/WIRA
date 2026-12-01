import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { logAdminAction } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/locations/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const level = body?.level;

    const data: { name?: string; latitude?: number; longitude?: number } = {};
    if (typeof body?.name === "string") data.name = body.name;
    if (typeof body?.latitude === "number") data.latitude = body.latitude;
    if (typeof body?.longitude === "number") data.longitude = body.longitude;

    if (level === "county") {
      const updated = await prisma.county.update({ where: { id }, data });
      await logAdminAction(session.userId, "COUNTY_UPDATED", "County", id, data);
      return NextResponse.json({ county: updated });
    }
    if (level === "constituency") {
      const updated = await prisma.constituency.update({ where: { id }, data });
      await logAdminAction(session.userId, "CONSTITUENCY_UPDATED", "Constituency", id, data);
      return NextResponse.json({ constituency: updated });
    }
    if (level === "town") {
      const townData: typeof data & { constituencyId?: string | null } = { ...data };
      if (typeof body?.constituencyId === "string" || body?.constituencyId === null) {
        townData.constituencyId = body.constituencyId || null;
      }
      const updated = await prisma.town.update({ where: { id }, data: townData });
      await logAdminAction(session.userId, "TOWN_UPDATED", "Town", id, townData);
      return NextResponse.json({ town: updated });
    }
    if (level === "neighbourhood") {
      const updated = await prisma.neighbourhood.update({ where: { id }, data });
      await logAdminAction(session.userId, "NEIGHBOURHOOD_UPDATED", "Neighbourhood", id, data);
      return NextResponse.json({ neighbourhood: updated });
    }

    throw new ApiError("Unknown location level.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext<"/api/admin/locations/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const level = new URL(request.url).searchParams.get("level");

    if (level === "neighbourhood") {
      await prisma.neighbourhood.delete({ where: { id } });
      await logAdminAction(session.userId, "NEIGHBOURHOOD_DELETED", "Neighbourhood", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "town") {
      const [profiles, requests, neighbourhoods] = await Promise.all([
        prisma.professionalProfile.count({ where: { townId: id } }),
        prisma.serviceRequest.count({ where: { townId: id } }),
        prisma.neighbourhood.count({ where: { townId: id } }),
      ]);
      if (profiles > 0 || requests > 0) throw new ApiError("Cannot delete a town that is still referenced by real records.");
      if (neighbourhoods > 0) throw new ApiError("Delete this town's neighbourhoods first.");
      await prisma.town.delete({ where: { id } });
      await logAdminAction(session.userId, "TOWN_DELETED", "Town", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "constituency") {
      const [profiles, requests, hiringRequests, serviceAreas, towns] = await Promise.all([
        prisma.professionalProfile.count({ where: { constituencyId: id } }),
        prisma.serviceRequest.count({ where: { constituencyId: id } }),
        prisma.hiringRequest.count({ where: { workLocationConstituencyId: id } }),
        prisma.professionalServiceArea.count({ where: { constituencyId: id } }),
        prisma.town.count({ where: { constituencyId: id } }),
      ]);
      if (profiles > 0 || requests > 0 || hiringRequests > 0 || serviceAreas > 0) {
        throw new ApiError("Cannot delete a constituency that is still referenced by real records.");
      }
      if (towns > 0) {
        await prisma.town.updateMany({ where: { constituencyId: id }, data: { constituencyId: null } });
      }
      await prisma.constituency.delete({ where: { id } });
      await logAdminAction(session.userId, "CONSTITUENCY_DELETED", "Constituency", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "county") {
      const [profiles, requests, towns, constituencies] = await Promise.all([
        prisma.professionalProfile.count({ where: { countyId: id } }),
        prisma.serviceRequest.count({ where: { countyId: id } }),
        prisma.town.count({ where: { countyId: id } }),
        prisma.constituency.count({ where: { countyId: id } }),
      ]);
      if (profiles > 0 || requests > 0) throw new ApiError("Cannot delete a county that is still referenced by real records.");
      if (towns > 0) throw new ApiError("Delete this county's towns first.");
      if (constituencies > 0) throw new ApiError("Delete this county's constituencies first.");
      await prisma.county.delete({ where: { id } });
      await logAdminAction(session.userId, "COUNTY_DELETED", "County", id);
      return NextResponse.json({ ok: true });
    }

    throw new ApiError("Unknown location level.");
  } catch (error) {
    return handleApiError(error);
  }
}
