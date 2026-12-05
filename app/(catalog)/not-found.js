import Link from "next/link";

export default function CatalogNotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary">Paket tidak tersedia</h1>
      <p className="text-slate-700">Pilih paket lain dari katalog Sailing atau Trip Darat Flores.</p>
      <div className="flex flex-wrap gap-4">
        <Link href="/sailing" className="font-semibold text-primary underline">Sailing Labuan Bajo</Link>
        <Link href="/flores-trips" className="font-semibold text-primary underline">Trip Darat Flores</Link>
      </div>
    </div>
  );
}
