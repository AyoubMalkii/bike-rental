import Link from "next/link";
import Image from "next/image";
import BikeImage from "@/Images/Bike.png";

const TYPES = [
  { title: "City", text: "Comfortable everyday bikes for getting around town." },
  { title: "Mountain", text: "Front suspension and wide tyres for trails." },
  { title: "Beach", text: "Relaxed cruisers for the coast." },
  { title: "Electric", text: "Pedal assist for longer rides and hills." },
];

export default function Home() {
  return (
    <main className="flex flex-col min-h-[calc(100dvh-4rem)]">
      <section className="w-full py-12 md:py-24">
        <div className="container px-4 md:px-6 grid gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl">Rent a bike, explore the city</h1>
            <p className="max-w-[600px] text-gray-500 md:text-xl">
              Pick a bike, choose your dates and see the price before you book. Cancel any time from your account.
            </p>
            <div className="flex gap-2">
              <Link className="inline-flex h-10 items-center rounded-md bg-gray-900 px-8 text-sm font-medium text-white hover:bg-gray-800" href="/bikes">
                Browse bikes
              </Link>
              <Link className="inline-flex h-10 items-center rounded-md border px-8 text-sm font-medium hover:bg-gray-100" href="/signup">
                Create an account
              </Link>
            </div>
          </div>
          <Image src={BikeImage} alt="A rental bike" className="mx-auto rounded-xl object-cover" priority />
        </div>
      </section>
      <section className="w-full py-12 bg-gray-100">
        <div className="container px-4 md:px-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TYPES.map((t) => (
            <div key={t.title} className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">{t.title}</h3>
              <p className="text-gray-500 text-sm mt-1">{t.text}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="py-6 px-4 md:px-6 border-t text-xs text-gray-500">© {new Date().getFullYear()} CityRide demo project</footer>
    </main>
  );
}
