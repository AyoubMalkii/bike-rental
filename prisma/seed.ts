import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BIKES = [
  { name: "Urban Classic", type: "city", description: "Upright city bike with basket and lights.", pricePerDay: 15 },
  { name: "Trail Runner", type: "mountain", description: "Front suspension, 21 gears, wide tyres.", pricePerDay: 25 },
  { name: "Sea Breeze", type: "beach", description: "Single-speed cruiser with a comfy saddle.", pricePerDay: 12 },
  { name: "E-Volt 500", type: "electric", description: "Pedal assist with a range of about 60 km.", pricePerDay: 40 },
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env before seeding");
  }

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, fname: "Admin", lname: "User", dob: "1990-01-01", role: "admin", passwordHash: await bcrypt.hash(password, 12) },
  });

  if ((await prisma.bike.count()) === 0) {
    // createMany is not supported on SQLite in Prisma 5.10
    for (const data of BIKES) await prisma.bike.create({ data });
  }
  console.log(`Seeded admin ${email} and ${await prisma.bike.count()} bikes`);
}

main().finally(() => prisma.$disconnect());
