import CatalogDetail from "@/components/catalog/CatalogDetail";
import { tripMetadata } from "@/lib/catalog";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return tripMetadata("land", slug);
}

export default async function LandTripPage({ params }) {
  const { slug } = await params;
  return <CatalogDetail category="land" slug={slug} />;
}
