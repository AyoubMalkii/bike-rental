import { test } from "node:test";
import assert from "node:assert/strict";
import { signupSchema, bookingSchema, ageOn } from "../lib/validation";
import { rentalDays, toDate } from "../lib/server/booking";
import { safeNext } from "../lib/client";

const valid = { fname: "Sara", lname: "Ben Ali", email: "Sara@Example.com", dob: "1995-05-10", password: "longpassword1" };

test("signup accepts a valid user and normalises the email", () => {
  const r = signupSchema.parse(valid);
  assert.equal(r.email, "sara@example.com");
});

test("signup rejects weak passwords", () => {
  assert.equal(signupSchema.safeParse({ ...valid, password: "short1" }).success, false);
  assert.equal(signupSchema.safeParse({ ...valid, password: "onlyletterslong" }).success, false);
});

test("signup rejects users under 18", () => {
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - 17);
  assert.equal(signupSchema.safeParse({ ...valid, dob: dob.toISOString().slice(0, 10) }).success, false);
});

test("signup ignores a client-supplied role", () => {
  const r = signupSchema.parse({ ...valid, role: "admin" } as never);
  assert.equal("role" in r, false);
});

test("ageOn counts birthdays correctly", () => {
  assert.equal(ageOn("2000-06-15", new Date("2018-06-14T00:00:00Z")), 17);
  assert.equal(ageOn("2000-06-15", new Date("2018-06-15T00:00:00Z")), 18);
});

test("booking dates must be ISO format", () => {
  assert.equal(bookingSchema.safeParse({ bikeId: 1, startDate: "12/01/2027", endDate: "2027-01-02" }).success, false);
});

test("rental days include both ends", () => {
  assert.equal(rentalDays(toDate("2027-01-01"), toDate("2027-01-01")), 1);
  assert.equal(rentalDays(toDate("2027-01-01"), toDate("2027-01-03")), 3);
});

test("safeNext blocks open redirects", () => {
  assert.equal(safeNext("/bookings"), "/bookings");
  assert.equal(safeNext("//evil.example"), "/bikes");
  assert.equal(safeNext("https://evil.example"), "/bikes");
});
