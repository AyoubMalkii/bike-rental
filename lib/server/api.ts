import type { NextApiRequest, NextApiResponse } from "next";
import type { ZodType } from "zod";
import prisma from "@/lib/prisma";
import { getSession } from "./session";

export type AuthedUser = { id: number; email: string; role: "user" | "admin"; fname: string; lname: string };

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * CSRF defence for cookie-authenticated routes: state-changing requests must
 * come from this site (Origin check) and carry a JSON body, which a plain
 * cross-site HTML form cannot send.
 */
function assertSameOrigin(req: NextApiRequest) {
  if (!MUTATING.has(req.method ?? "")) return;
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host && new URL(origin).host !== host) {
    throw new HttpError(403, "Cross-site request blocked");
  }
  if (req.method !== "DELETE" && !String(req.headers["content-type"] ?? "").includes("application/json")) {
    throw new HttpError(415, "Expected application/json");
  }
}

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new HttpError(400, first ? `${first.path.join(".") || "body"}: ${first.message}` : "Invalid input");
  }
  return result.data;
}

export async function currentUser(req: NextApiRequest, res: NextApiResponse): Promise<AuthedUser | null> {
  const session = await getSession(req, res);
  if (!session.userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, role: true, fname: true, lname: true },
  });
  if (!user) {
    session.destroy(); // account was deleted
    return null;
  }
  return user as AuthedUser;
}

export async function requireUser(req: NextApiRequest, res: NextApiResponse) {
  const user = await currentUser(req, res);
  if (!user) throw new HttpError(401, "Please sign in");
  return user;
}

export async function requireAdmin(req: NextApiRequest, res: NextApiResponse) {
  const user = await requireUser(req, res);
  // Role is re-read from the database on every request, not trusted from the cookie.
  if (user.role !== "admin") throw new HttpError(403, "Admins only");
  return user;
}

type Handler = (req: NextApiRequest, res: NextApiResponse) => Promise<void>;

/** Wraps a route: method allow-list, CSRF check and uniform error responses. */
export function route(handlers: Partial<Record<string, Handler>>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const handler = handlers[req.method ?? ""];
    if (!handler) {
      res.setHeader("Allow", Object.keys(handlers).join(", "));
      return res.status(405).json({ error: "Method not allowed" });
    }
    try {
      assertSameOrigin(req);
      await handler(req, res);
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
      console.error(err); // details stay in the server log, never in the response
      return res.status(500).json({ error: "Something went wrong" });
    }
  };
}
