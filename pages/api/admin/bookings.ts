import prisma from "@/lib/prisma";
import { route, requireAdmin } from "@/lib/server/api";

export default route({
  GET: async (req, res) => {
    await requireAdmin(req, res);
    const bookings = await prisma.booking.findMany({
      include: { bike: { select: { name: true } }, user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    res.status(200).json({ bookings });
  },
});
