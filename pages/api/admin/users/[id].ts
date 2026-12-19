import prisma from "@/lib/prisma";
import { route, parseBody, requireAdmin, HttpError } from "@/lib/server/api";
import { idParam } from "@/lib/validation";

export default route({
  DELETE: async (req, res) => {
    const admin = await requireAdmin(req, res);
    const id = parseBody(idParam, req.query.id);
    if (id === admin.id) throw new HttpError(400, "You can't delete your own account");
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new HttpError(404, "User not found");
    await prisma.user.delete({ where: { id } });
    res.status(204).end();
  },
});
