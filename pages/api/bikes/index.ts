import prisma from "@/lib/prisma";
import { route, parseBody, requireAdmin } from "@/lib/server/api";
import { bikeSchema } from "@/lib/validation";

export default route({
  // Public: active bikes only.
  GET: async (_req, res) => {
    const bikes = await prisma.bike.findMany({ where: { active: true }, orderBy: { pricePerDay: "asc" } });
    res.status(200).json({ bikes });
  },
  POST: async (req, res) => {
    await requireAdmin(req, res);
    const data = parseBody(bikeSchema, req.body);
    const bike = await prisma.bike.create({ data });
    res.status(201).json({ bike });
  },
});
