import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { route, parseBody } from "@/lib/server/api";
import { getSession } from "@/lib/server/session";
import { signupSchema } from "@/lib/validation";

export default route({
  POST: async (req, res) => {
    const data = parseBody(signupSchema, req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    // Only the listed fields are written: the client can't choose its id or role.
    const user = await prisma.user.create({
      data: {
        email: data.email,
        fname: data.fname,
        lname: data.lname,
        dob: data.dob,
        passwordHash: await bcrypt.hash(data.password, 12),
        role: "user",
      },
      select: { id: true, role: true },
    });

    const session = await getSession(req, res);
    session.userId = user.id;
    session.role = "user";
    await session.save();

    res.status(201).json({ ok: true });
  },
});
