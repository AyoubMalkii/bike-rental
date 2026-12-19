import prisma from "@/lib/prisma";
import { route, parseBody, requireAdmin, HttpError } from "@/lib/server/api";
import { bikeSchema, idParam } from "@/lib/validation";

export default route({
  PUT: async (req, res) => {
    await requireAdmin(req, res);
    const id = parseBody(idParam, req.query.id);
    const data = parseBody(bikeSchema.partial(), req.body);
    const exists = await prisma.bike.findUnique({ where: { id } });
    if (!exists) throw new HttpError(404, "Bike not found");
    const bike = await prisma.bike.update({ where: { id }, data });
    res.status(200).json({ bike });
  },
  DELETE: async (req, res) => {
    await requireAdmin(req, res);
    const id = parseBody(idParam, req.query.id);
    // Soft delete: keeps past bookings intact.
    const exists = await prisma.bike.findUnique({ where: { id } });
    if (!exists) throw new HttpError(404, "Bike not found");
    await prisma.bike.update({ where: { id }, data: { active: false } });
    res.status(204).end();
  },
});
