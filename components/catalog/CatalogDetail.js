import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  boatClassLabels,
  catalogCategories,
  findCatalogTrip,
  formatCatalogPrice,
  hasCabinPricing,
  tripTypeLabels,
} from "@/lib/catalog";

function paxRange(minPax, maxPax) {
  if (minPax === maxPax) return `${minPax} peserta`;
  return `${minPax}–${maxPax} peserta`;
}

function CatalogPricing({ trip }) {
  if (hasCabinPricing(trip)) {
    return (
      <div>
        <h2 className="text-xl font-bold text-primary">Pilihan kabin</h2>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {trip.cabins.map((cabin) => {
            const addPaxPrice = formatCatalogPrice(cabin.addPaxPrice);
            return (
              <li key={cabin.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-bold text-primary">{cabin.name}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {cabin.bedType} · {paxRange(cabin.minPax, cabin.maxPax)}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {formatCatalogPrice(cabin.price) ?? "Harga perlu dikonfirmasi"}
                </p>
                {addPaxPrice && <p className="mt-1 text-sm text-slate-600">Tambahan {addPaxPrice}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (trip.tripType === "private" && trip.rates?.length) {
    return (
      <div>
        <h2 className="text-xl font-bold text-primary">Tarif private</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm text-slate-800">
            <caption className="sr-only">Tarif berdasarkan durasi dan jumlah peserta</caption>
            <thead className="bg-slate-100">
              <tr>
                <th scope="col" className="px-4 py-3">Durasi</th>
                <th scope="col" className="px-4 py-3">Jumlah peserta</th>
                <th scope="col" className="px-4 py-3">Harga</th>
              </tr>
            </thead>
            <tbody>
              {trip.rates.map((rate) => (
                <tr key={`${rate.duration}-${rate.minPax}-${rate.maxPax}`} className="border-t border-slate-200">
                  <td className="px-4 py-3">{rate.duration}</td>
                  <td className="px-4 py-3">{paxRange(rate.minPax, rate.maxPax)}</td>
                  <td className="px-4 py-3 font-semibold">
                    {formatCatalogPrice(rate.price) ?? "Harga perlu dikonfirmasi"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-primary">Harga paket</h2>
      <p className="mt-2 font-semibold text-slate-800">
        {formatCatalogPrice(trip.price) ?? "Harga perlu dikonfirmasi"}
      </p>
    </div>
  );
}

export default function CatalogDetail({ category, slug }) {
  const trip = findCatalogTrip(category, slug);
  if (!trip) notFound();

  const { label, href } = catalogCategories[category];
  const details = [
    ["Destinasi", trip.destination],
    ["Durasi", trip.durations.join(" / ")],
    ["Kapasitas", trip.capacity ? `Maks. ${trip.capacity} peserta` : null],
    ["Kelas kapal", boatClassLabels[trip.classCode]],
  ];
  const tripLists = [
    ["Fasilitas", trip.facilities],
    ["Termasuk", trip.includes],
    ["Belum termasuk", trip.excludes],
  ];

  return (
    <article className="mx-auto max-w-3xl space-y-7">
      <header className="space-y-3">
        <Link href={href} className="text-sm font-semibold text-primary underline underline-offset-4">
          {label}
        </Link>
        <p className="text-sm font-medium text-primary">{tripTypeLabels[trip.tripType]}</p>
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">{trip.title}</h1>
        <p className="text-slate-700">{trip.summary}</p>
      </header>
      {trip.cover && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
          <Image src={trip.cover.src} alt={trip.cover.alt} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      {trip.gallery?.length > 0 && (
        <ul aria-label="Foto tambahan" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {trip.gallery.map((image) => (
            <li key={image.src} className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image src={image.src} alt={image.alt} fill sizes="(min-width: 640px) 256px, 50vw" className="object-cover" />
            </li>
          ))}
        </ul>
      )}
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        {details.filter(([, value]) => value).map(([name, value]) => (
          <div key={name}>
            <dt className="text-xs font-medium text-slate-600">{name}</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <CatalogPricing trip={trip} />
      {trip.itinerary?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-primary">Itinerary</h2>
          <div className="mt-3 space-y-2">
            {trip.itinerary.map((description, index) => (
              <details key={index} open={index === 0} className="rounded-xl border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer font-semibold text-primary">Hari {index + 1}</summary>
                <p className="mt-2 text-sm text-slate-700">{description}</p>
              </details>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {tripLists.filter(([, items]) => items?.length > 0).map(([name, items]) => (
          <div key={name}>
            <h2 className="text-lg font-bold text-primary">{name}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}
