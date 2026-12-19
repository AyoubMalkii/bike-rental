import { route, currentUser } from "@/lib/server/api";

export default route({
  GET: async (req, res) => {
    res.status(200).json({ user: await currentUser(req, res) });
  },
});
