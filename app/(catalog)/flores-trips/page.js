import CatalogListing from "@/components/catalog/CatalogListing";

export const metadata = {
  title: "Trip Darat Flores | MenujuFloresTrip",
  description: "Jelajahi pilihan Open Trip dan Private Trip darat Flores.",
};

export default async function LandCatalogPage({ searchParams }) {
  return <CatalogListing category="land" searchParams={await searchParams} />;
}
