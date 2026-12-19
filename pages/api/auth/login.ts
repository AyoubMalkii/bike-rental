import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { route, parseBody } from "@/lib/server/api";
import { getSession } from "@/lib/server/session";
import { clearFailures, isRateLimited, recordFailure } from "@/lib/server/ratelimit";
import { loginSchema } from "@/lib/validation";

// Compared against when the email doesn't exist, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export default route({
  POST: async (req, res) => {
    const { email, password } = parseBody(loginSchema, req.body);
    const key = `${req.socket.remoteAddress ?? "?"}:${email}`;

    if (isRateLimited(key)) {
      res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !valid) {
      recordFailure(key);
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    clearFailures(key);
    const session = await getSession(req, res);
    session.userId = user.id;
    session.role = user.role as "user" | "admin";
    await session.save();

    res.status(200).json({ ok: true, role: user.role });
  },
});
