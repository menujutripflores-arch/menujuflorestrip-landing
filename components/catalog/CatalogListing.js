import Image from "next/image";
import Link from "next/link";
import {
  boatClassLabels,
  catalogCategories,
  formatCatalogPrice,
  hasCabinPricing,
  listCatalogTrips,
  tripTypeLabels,
} from "@/lib/catalog";

const fieldClassName =
  "mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900";

function CatalogCard({ trip, href }) {
  let priceLabel = formatCatalogPrice(trip.price) ?? "Harga perlu dikonfirmasi";
  if (hasCabinPricing(trip)) priceLabel = "Lihat tarif kabin";
  if (trip.tripType === "private" && trip.rates?.length) {
    priceLabel = "Lihat tarif private";
  }

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {trip.cover && (
        <div className="relative aspect-[16/9]">
          <Image
            src={trip.cover.src}
            alt={trip.cover.alt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex grow flex-col gap-3 p-5">
        <p className="text-sm text-primary">
          {[tripTypeLabels[trip.tripType], boatClassLabels[trip.classCode]]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h2 className="text-lg font-bold text-primary">{trip.title}</h2>
        <p className="text-sm text-slate-600">
          {trip.destination} · {trip.durations.join(" / ")}
          {trip.capacity ? ` · Maks. ${trip.capacity} peserta` : ""}
        </p>
        <p className="text-sm text-slate-700">{trip.summary}</p>
        <p className="mt-auto pt-1 font-semibold text-primary">{priceLabel}</p>
        <Link
          href={`${href}/${trip.slug}`}
          aria-label={`Lihat detail ${trip.title}`}
          className="w-fit font-semibold text-primary underline underline-offset-4"
        >
          Lihat detail
        </Link>
      </div>
    </li>
  );
}

export default function CatalogListing({ category, searchParams }) {
  const { label, href } = catalogCategories[category];
  const trips = listCatalogTrips(category);

  if (!trips) {
    return (
      <>
        <h1 className="text-3xl font-bold text-primary">{label}</h1>
        <p className="mt-4 text-slate-700">Katalog belum tersedia.</p>
        <Link href="/#trip" className="mt-4 inline-block font-semibold text-primary underline">
          Lihat pilihan trip di beranda
        </Link>
      </>
    );
  }

  const query = typeof searchParams.q === "string" ? searchParams.q.trim() : "";
  const search = query.toLocaleLowerCase("id-ID");
  const primaryFacet =
    category === "sailing"
      ? {
          name: "class",
          label: "Kelas kapal",
          values: (trip) => [trip.classCode],
          labels: boatClassLabels,
        }
      : {
          name: "destination",
          label: "Destinasi",
          values: (trip) => [trip.destination],
        };
  const facets = [
    { name: "type", label: "Tipe trip", values: (trip) => [trip.tripType], labels: tripTypeLabels },
    primaryFacet,
    { name: "duration", label: "Durasi", values: (trip) => trip.durations },
  ].map((facet) => {
    const options = Array.from(new Set(trips.flatMap(facet.values))).filter(Boolean);
    const value = options.includes(searchParams[facet.name]) ? searchParams[facet.name] : "";
    return { ...facet, options, value };
  });
  const results = trips.filter(
    (trip) =>
      trip.title.toLocaleLowerCase("id-ID").includes(search) &&
      facets.every(({ value, values }) => !value || values(trip).includes(value)),
  );
  const formKey = JSON.stringify([query, ...facets.map(({ value }) => value)]);

  return (
    <>
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">{label}</h1>
      <form
        key={formKey}
        action={href}
        method="get"
        className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="block text-sm font-semibold text-slate-800">
          Cari nama paket
          <input name="q" type="search" defaultValue={query} className={fieldClassName} />
        </label>
        {facets.map(({ name, label, options, labels, value }) => (
          <label key={name} className="block text-sm font-semibold text-slate-800">
            {label}
            <select name={name} defaultValue={value} className={fieldClassName}>
              <option value="">Semua</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {labels?.[option] ?? option}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-4">
          <button className="rounded-lg bg-primary px-4 py-2 font-semibold text-white">
            Tampilkan hasil
          </button>
          <Link href={href} className="text-sm font-semibold text-primary underline">
            Atur ulang
          </Link>
        </div>
      </form>
      <p className="my-5 text-sm text-slate-700">{results.length} paket ditemukan</p>
      {results.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((trip) => <CatalogCard key={trip.id} trip={trip} href={href} />)}
        </ul>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-slate-700">
          Tidak ada paket yang cocok. Coba nama atau filter lain.
        </p>
      )}
    </>
  );
}
