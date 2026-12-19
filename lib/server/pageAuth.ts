import type { GetServerSidePropsContext, Redirect } from "next";
import prisma from "@/lib/prisma";
import { getSession } from "./session";

/** For getServerSideProps: returns the signed-in user or a redirect. */
type PageUser = { id: number; email: string; fname: string; role: string };

export async function pageUser(
  ctx: GetServerSidePropsContext,
  opts: { admin?: boolean } = {},
): Promise<{ redirect: Redirect } | { user: PageUser }> {
  const session = await getSession(ctx.req, ctx.res);
  const user = session.userId
    ? await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, fname: true, role: true },
      })
    : null;

  if (!user) {
    return { redirect: { destination: `/login?next=${encodeURIComponent(ctx.resolvedUrl)}`, permanent: false } };
  }
  if (opts.admin && user.role !== "admin") {
    return { redirect: { destination: "/bikes", permanent: false } };
  }
  return { user };
}
