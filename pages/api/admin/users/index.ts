import prisma from "@/lib/prisma";
import { route, requireAdmin } from "@/lib/server/api";

export default route({
  GET: async (req, res) => {
    await requireAdmin(req, res);
    // passwordHash is never selected.
    const users = await prisma.user.findMany({
      select: { id: true, email: true, fname: true, lname: true, role: true, createdAt: true, _count: { select: { bookings: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ users });
  },
});
