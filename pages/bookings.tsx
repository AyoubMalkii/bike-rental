import type { GetServerSideProps } from "next";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api, money } from "@/lib/client";
import { pageUser } from "@/lib/server/pageAuth";

type Booking = {
  id: number; startDate: string; endDate: string; totalPrice: number; status: string;
  bike: { name: string; type: string };
};

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const r = await pageUser(ctx);
  return "redirect" in r ? r : { props: {} };
};

const day = (iso: string) => iso.slice(0, 10);

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");

  const load = () => api<{ bookings: Booking[] }>("/api/bookings").then((d) => setBookings(d.bookings)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function cancel(id: number) {
    try {
      await api(`/api/bookings/${id}`, "DELETE");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="container px-4 md:px-6 py-10 space-y-4">
      <h1 className="text-3xl font-bold">My bookings</h1>
      {error && <p className="text-red-600">{error}</p>}
      {bookings.length === 0 && <p className="text-gray-500">No bookings yet.</p>}
      <ul className="space-y-3 max-w-2xl">
        {bookings.map((b) => (
          <li key={b.id} className="rounded-lg border p-4 flex justify-between items-center">
            <div>
              <p className="font-semibold">{b.bike.name}</p>
              <p className="text-sm text-gray-500">{day(b.startDate)} → {day(b.endDate)} · {money(b.totalPrice)}</p>
              <p className={`text-xs ${b.status === "confirmed" ? "text-green-700" : "text-gray-400"}`}>{b.status}</p>
            </div>
            {b.status === "confirmed" && <Button size="sm" variant="outline" onClick={() => cancel(b.id)}>Cancel</Button>}
          </li>
        ))}
      </ul>
    </main>
  );
}
