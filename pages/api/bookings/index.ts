import prisma from "@/lib/prisma";
import { route, parseBody, requireUser, HttpError } from "@/lib/server/api";
import { bookingSchema } from "@/lib/validation";
import { MAX_RENTAL_DAYS, rentalDays, toDate, todayUtc } from "@/lib/server/booking";

export default route({
  // A user only ever sees their own bookings.
  GET: async (req, res) => {
    const user = await requireUser(req, res);
    const bookings = await prisma.booking.findMany({
      where: { userId: user.id },
      include: { bike: { select: { name: true, type: true } } },
      orderBy: { startDate: "desc" },
    });
    res.status(200).json({ bookings });
  },
  POST: async (req, res) => {
    const user = await requireUser(req, res);
    const { bikeId, startDate, endDate } = parseBody(bookingSchema, req.body);
    const start = toDate(startDate);
    const end = toDate(endDate);

    if (start < todayUtc()) throw new HttpError(400, "Start date is in the past");
    if (end < start) throw new HttpError(400, "End date is before start date");
    const days = rentalDays(start, end);
    if (days > MAX_RENTAL_DAYS) throw new HttpError(400, `Maximum rental is ${MAX_RENTAL_DAYS} days`);

    // Check-and-insert in one transaction so two people can't book the same days.
    const booking = await prisma.$transaction(async (tx) => {
      const bike = await tx.bike.findFirst({ where: { id: bikeId, active: true } });
      if (!bike) throw new HttpError(404, "Bike not found");

      const overlap = await tx.booking.findFirst({
        where: { bikeId, status: "confirmed", startDate: { lte: end }, endDate: { gte: start } },
      });
      if (overlap) throw new HttpError(409, "This bike is already booked for some of those days");

      // Price is computed on the server, never taken from the client.
      return tx.booking.create({
        data: { userId: user.id, bikeId, startDate: start, endDate: end, totalPrice: days * bike.pricePerDay },
      });
    });

    res.status(201).json({ booking });
  },
});
