import type { IncomingMessage, ServerResponse } from "http";
import { getIronSession, type SessionOptions } from "iron-session";

export type SessionData = {
  userId?: number;
  role?: "user" | "admin";
};

function sessionPassword(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long");
  }
  return secret;
}

export const sessionOptions = (): SessionOptions => ({
  password: sessionPassword(),
  cookieName: "bike_rental_session",
  ttl: 60 * 60 * 8, // 8 hours
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
});

export function getSession(req: IncomingMessage, res: ServerResponse) {
  return getIronSession<SessionData>(req, res, sessionOptions());
}
