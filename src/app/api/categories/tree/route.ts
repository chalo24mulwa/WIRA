import { NextResponse } from "next/server";
import { getFullTaxonomyTree } from "@/lib/directory";

/**
 * Public read-only endpoint mirroring the website's services directory
 * (MainCategory -> Subcategory -> Profession -> Specialization), for native
 * clients that can't run the Server Components that fetch this via Prisma
 * directly.
 */
export async function GET() {
  const mainCategories = await getFullTaxonomyTree();
  return NextResponse.json({ mainCategories });
}
