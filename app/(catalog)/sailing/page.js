import CatalogListing from "@/components/catalog/CatalogListing";

export const metadata = {
  title: "Sailing Labuan Bajo | MenujuFloresTrip",
  description: "Jelajahi paket Open Trip dan Private Trip Sailing Labuan Bajo.",
};

export default async function SailingCatalogPage({ searchParams }) {
  return <CatalogListing category="sailing" searchParams={await searchParams} />;
}
