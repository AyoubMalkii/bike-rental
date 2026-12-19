import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, money, type Me } from "@/lib/client";

type Bike = { id: number; name: string; type: string; description: string; pricePerDay: number };

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function Bikes() {
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [me, setMe] = useState<Me>(null);
  const [selected, setSelected] = useState<Bike | null>(null);
  const [start, setStart] = useState(todayIso());
  const [end, setEnd] = useState(todayIso());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api<{ bikes: Bike[] }>("/api/bikes").then((d) => setBikes(d.bikes));
    api<{ user: Me }>("/api/auth/me").then((d) => setMe(d.user));
  }, []);

  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1;

  async function book() {
    if (!selected) return;
    setMsg(null);
    try {
      await api("/api/bookings", "POST", { bikeId: selected.id, startDate: start, endDate: end });
      setMsg({ ok: true, text: `Booked ${selected.name} for ${days} day(s).` });
      setSelected(null);
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }

  return (
    <main className="container px-4 md:px-6 py-10 space-y-6">
      <h1 className="text-3xl font-bold">Our bikes</h1>
      {msg && (
        <p role="status" className={msg.ok ? "text-green-700" : "text-red-600"}>
          {msg.text} {msg.ok && <Link className="underline" href="/bookings">See my bookings</Link>}
        </p>
      )}
      {bikes.length === 0 && <p className="text-gray-500">No bikes available yet.</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bikes.map((b) => (
          <div key={b.id} className="rounded-lg border p-5 space-y-2">
            <div className="flex justify-between items-baseline">
              <h2 className="text-lg font-bold">{b.name}</h2>
              <span className="text-xs uppercase tracking-wide text-gray-500">{b.type}</span>
            </div>
            <p className="text-sm text-gray-600">{b.description}</p>
            <p className="font-semibold">{money(b.pricePerDay)} / day</p>
            {me ? (
              <Button size="sm" onClick={() => { setSelected(b); setMsg(null); }}>Book</Button>
            ) : (
              <Link className="text-sm underline" href="/login?next=/bikes">Sign in to book</Link>
            )}
          </div>
        ))}
      </div>

      {selected && (
        <div className="rounded-lg border p-5 max-w-md space-y-3 bg-gray-50">
          <h2 className="font-bold">Book {selected.name}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="start">From</Label>
              <Input id="start" type="date" min={todayIso()} value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="end">To</Label>
              <Input id="end" type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          {days > 0 && <p className="text-sm">{days} day(s) · estimated {money(days * selected.pricePerDay)}</p>}
          <div className="flex gap-2">
            <Button onClick={book} disabled={days < 1}>Confirm booking</Button>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
          </div>
        </div>
      )}
    </main>
  );
}
