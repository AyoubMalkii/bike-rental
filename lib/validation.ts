import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD");

export function ageOn(dob: string, today = new Date()): number {
  const d = new Date(dob + "T00:00:00Z");
  let age = today.getUTCFullYear() - d.getUTCFullYear();
  const m = today.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && today.getUTCDate() < d.getUTCDate())) age--;
  return age;
}

export const signupSchema = z.object({
  fname: z.string().trim().min(1, "Required").max(50),
  lname: z.string().trim().min(1, "Required").max(50),
  email: z.string().trim().toLowerCase().email("Invalid email").max(254),
  dob: isoDate.refine((v) => ageOn(v) >= 18, "You must be at least 18 years old"),
  password: z
    .string()
    .min(10, "At least 10 characters")
    .max(128, "At most 128 characters")
    .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Use letters and at least one number"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

export const BIKE_TYPES = ["city", "mountain", "beach", "electric"] as const;

export const bikeSchema = z.object({
  name: z.string().trim().min(2).max(60),
  type: z.enum(BIKE_TYPES),
  description: z.string().trim().min(5).max(300),
  pricePerDay: z.number().positive().max(1000),
  active: z.boolean().optional(),
});

export const bookingSchema = z.object({
  bikeId: z.number().int().positive(),
  startDate: isoDate,
  endDate: isoDate,
});

export const idParam = z.coerce.number().int().positive();
