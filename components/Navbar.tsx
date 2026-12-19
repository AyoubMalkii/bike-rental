import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api, type Me } from "@/lib/client";

export default function Navbar() {
  const router = useRouter();
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api<{ user: Me }>("/api/auth/me")
      .then((d) => setMe(d.user))
      .catch(() => setMe(null))
      .finally(() => setLoaded(true));
  }, [router.asPath]);

  async function logout() {
    await api("/api/auth/logout", "POST", {});
    setMe(null);
    router.push("/");
  }

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={router.pathname === href ? "text-gray-900 font-semibold" : "text-gray-500 hover:text-gray-900"}
    >
      {label}
    </Link>
  );

  return (
    <header className="flex items-center h-16 px-4 w-full md:px-6 border-b">
      <Link className="mr-6 flex items-center gap-2 font-bold" href="/">
        <MountainIcon className="h-6 w-6" />
        <span>CityRide</span>
      </Link>
      <nav className="flex gap-4 flex-1 text-sm font-medium">
        {link("/bikes", "Bikes")}
        {me && link("/bookings", "My bookings")}
        {me?.role === "admin" && link("/admin", "Admin")}
      </nav>
      <div className="ml-auto flex items-center gap-3 text-sm">
        {loaded && me && (
          <>
            <span className="text-gray-500 hidden sm:inline">Hi, {me.fname}</span>
            <Button size="sm" variant="outline" onClick={logout}>Log out</Button>
          </>
        )}
        {loaded && !me && (
          <>
            <Link href="/signup"><Button size="sm">Sign up</Button></Link>
            <Link href="/login"><Button size="sm" variant="outline">Sign in</Button></Link>
          </>
        )}
      </div>
    </header>
  );
}

function MountainIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
    </svg>
  );
}
