import { route } from "@/lib/server/api";
import { getSession } from "@/lib/server/session";

export default route({
  POST: async (req, res) => {
    const session = await getSession(req, res);
    session.destroy();
    res.status(200).json({ ok: true });
  },
});
