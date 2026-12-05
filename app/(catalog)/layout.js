import Link from "next/link";
import { connection } from "next/server";
import { catalogCategories, hasCatalogFixtures } from "@/lib/catalog";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function CatalogLayout({ children }) {
  await connection();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Navigasi katalog" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <Link href="/" className="font-bold text-primary">MenujuFlores.trip</Link>
          {Object.values(catalogCategories).map(({ href, label }) => (
            <Link key={href} href={href} className="text-sm font-semibold text-primary">
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        {hasCatalogFixtures() && (
          <p className="mb-6 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-950">
            Data simulasi. Paket, itinerary, dan harga di halaman ini hanya untuk pengujian.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
