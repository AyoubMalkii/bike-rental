import type { GetServerSideProps } from "next";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, money } from "@/lib/client";
import { pageUser } from "@/lib/server/pageAuth";
import { BIKE_TYPES } from "@/lib/validation";

type User = { id: number; email: string; fname: string; lname: string; role: string; _count: { bookings: number } };
type Bike = { id: number; name: string; type: string; description: string; pricePerDay: number };
type Booking = { id: number; startDate: string; endDate: string; totalPrice: number; status: string; bike: { name: string }; user: { email: string } };

// The page itself is only rendered for admins; every API call it makes is checked again on the server.
export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const r = await pageUser(ctx, { admin: true });
  return "redirect" in r ? r : { props: { adminId: r.user.id } };
};

export default function Admin({ adminId }: { adminId: number }) {
  const [users, setUsers] = useState<User[]>([]);
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [newBike, setNewBike] = useState({ name: "", type: "city", description: "", pricePerDay: "" });

  const run = (p: Promise<unknown>) => p.catch((e: Error) => setError(e.message));
  const load = () => {
    run(api<{ users: User[] }>("/api/admin/users").then((d) => setUsers(d.users)));
    run(api<{ bikes: Bike[] }>("/api/bikes").then((d) => setBikes(d.bikes)));
    run(api<{ bookings: Booking[] }>("/api/admin/bookings").then((d) => setBookings(d.bookings)));
  };
  useEffect(load, []);

  async function addBike(e: FormEvent) {
    e.preventDefault();
    setError("");
    await run(api("/api/bikes", "POST", { ...newBike, pricePerDay: Number(newBike.pricePerDay) }).then(() => {
      setNewBike({ name: "", type: "city", description: "", pricePerDay: "" });
      load();
    }));
  }

  const del = (url: string) => run(api(url, "DELETE").then(load));

  return (
    <main className="container px-4 md:px-6 py-10 space-y-10">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      {error && <p role="alert" className="text-red-600">{error}</p>}

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Users ({users.length})</h2>
        <table className="w-full text-sm border">
          <thead className="bg-gray-100 text-left"><tr><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Role</th><th className="p-2">Bookings</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-2">{u.fname} {u.lname}</td><td className="p-2">{u.email}</td><td className="p-2">{u.role}</td><td className="p-2">{u._count.bookings}</td>
                <td className="p-2 text-right">
                  {u.id !== adminId && <Button size="sm" variant="outline" onClick={() => del(`/api/admin/users/${u.id}`)}>Delete</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Bikes ({bikes.length})</h2>
        <ul className="space-y-2">
          {bikes.map((b) => (
            <li key={b.id} className="flex justify-between items-center border rounded p-3 text-sm">
              <span><b>{b.name}</b> · {b.type} · {money(b.pricePerDay)}/day</span>
              <Button size="sm" variant="outline" onClick={() => del(`/api/bikes/${b.id}`)}>Remove</Button>
            </li>
          ))}
        </ul>
        <form onSubmit={addBike} className="grid gap-3 sm:grid-cols-2 max-w-2xl border rounded p-4">
          <div className="space-y-1"><Label htmlFor="bname">Name</Label><Input id="bname" value={newBike.name} onChange={(e) => setNewBike({ ...newBike, name: e.target.value })} /></div>
          <div className="space-y-1">
            <Label htmlFor="btype">Type</Label>
            <select id="btype" className="h-10 w-full rounded-md border px-3 text-sm" value={newBike.type} onChange={(e) => setNewBike({ ...newBike, type: e.target.value })}>
              {BIKE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-1 sm:col-span-2"><Label htmlFor="bdesc">Description</Label><Input id="bdesc" value={newBike.description} onChange={(e) => setNewBike({ ...newBike, description: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="bprice">Price per day (TND)</Label><Input id="bprice" type="number" min="1" step="0.5" value={newBike.pricePerDay} onChange={(e) => setNewBike({ ...newBike, pricePerDay: e.target.value })} /></div>
          <div className="flex items-end"><Button type="submit">Add bike</Button></div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent bookings</h2>
        <table className="w-full text-sm border">
          <thead className="bg-gray-100 text-left"><tr><th className="p-2">Bike</th><th className="p-2">User</th><th className="p-2">Dates</th><th className="p-2">Total</th><th className="p-2">Status</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="p-2">{b.bike.name}</td><td className="p-2">{b.user.email}</td>
                <td className="p-2">{b.startDate.slice(0, 10)} → {b.endDate.slice(0, 10)}</td><td className="p-2">{money(b.totalPrice)}</td><td className="p-2">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
