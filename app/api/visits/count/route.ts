import { readJson, withVisitor } from "@/lib/api";
import { ownerAddresses } from "@/lib/owner";
import { prisma } from "@/lib/prisma";
import { countedPage, countPage, isProgram } from "@/lib/visits";

/**
 * POST /api/visits/count: a page was opened. Body: { page, isVisit, source }. It only adds one to
 * a number. Who it was isn't kept, and the owner's own visits don't count.
 */
export const POST = withVisitor(async (userId, request: Request) => {
  const nothing = new Response(null, { status: 204 });
  if (isProgram(request.headers.get("user-agent"))) return nothing;
  const { page: path, isVisit, source } = await readJson(request);
  const page = await countedPage(path);
  if (!page) return nothing;
  const owners = ownerAddresses();
  if (userId && owners.length > 0) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { signInAddress: true, isDemo: true },
    });
    if (user && !user.isDemo && owners.includes(user.signInAddress ?? "")) return nothing;
  }
  await countPage(page, isVisit === true, source);
  return nothing;
});
