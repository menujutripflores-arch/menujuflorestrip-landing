import "server-only";
import { catalogFixtures } from "./catalog-fixtures";

export const catalogCategories = {
  sailing: { label: "Sailing Labuan Bajo", href: "/sailing" },
  land: { label: "Trip Darat Flores", href: "/flores-trips" },
};

export const tripTypeLabels = {
  open: "Open Trip",
  private: "Private Trip",
};

export const boatClassLabels = {
  SD: "Standard",
  SP: "Superior",
  DX: "Deluxe",
  LX: "Luxury",
  opendeck: "Opendeck Luxury",
  speedboat: "Speedboat",
};

const priceUnits = {
  pax: "peserta",
  cabin: "kabin",
  charter: "charter",
};

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function hasCatalogFixtures() {
  return process.env.CATALOG_SOURCE === "fixture";
}

export function listCatalogTrips(category) {
  if (!hasCatalogFixtures()) return null;

  return catalogFixtures.filter(
    (trip) => trip.category === category && trip.status === "published",
  );
}

export function findCatalogTrip(category, slug) {
  return listCatalogTrips(category)?.find((trip) => trip.slug === slug);
}

export function formatCatalogPrice(price) {
  if (
    price?.currency !== "IDR" ||
    !Number.isSafeInteger(price.amount) ||
    price.amount <= 0 ||
    !Object.hasOwn(priceUnits, price.unit)
  ) {
    return null;
  }

  return `${rupiah.format(price.amount)} / ${priceUnits[price.unit]}`;
}

export function hasCabinPricing(trip) {
  return (
    trip.category === "sailing" &&
    trip.tripType === "open" &&
    trip.subType === "overnight" &&
    trip.vesselType === "phinisi" &&
    trip.cabins?.length > 0
  );
}

export function tripMetadata(category, slug) {
  const trip = findCatalogTrip(category, slug);
  if (!trip) return { title: "Paket tidak tersedia | MenujuFloresTrip" };

  const title = `${trip.title} | MenujuFloresTrip`;
  return {
    title,
    description: trip.summary,
    openGraph: { title, description: trip.summary },
  };
}
