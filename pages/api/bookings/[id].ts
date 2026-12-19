import prisma from "@/lib/prisma";
import { route, parseBody, requireUser, HttpError } from "@/lib/server/api";
import { idParam } from "@/lib/validation";

export default route({
  // Cancel a booking: the owner or an admin.
  DELETE: async (req, res) => {
    const user = await requireUser(req, res);
    const id = parseBody(idParam, req.query.id);
    const booking = await prisma.booking.findUnique({ where: { id } });
    // Same 404 whether it doesn't exist or belongs to someone else (no ID probing).
    if (!booking || (booking.userId !== user.id && user.role !== "admin")) {
      throw new HttpError(404, "Booking not found");
    }
    await prisma.booking.update({ where: { id }, data: { status: "cancelled" } });
    res.status(204).end();
  },
});
