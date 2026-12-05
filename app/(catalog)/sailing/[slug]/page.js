import CatalogDetail from "@/components/catalog/CatalogDetail";
import { tripMetadata } from "@/lib/catalog";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return tripMetadata("sailing", slug);
}

export default async function SailingTripPage({ params }) {
  const { slug } = await params;
  return <CatalogDetail category="sailing" slug={slug} />;
}
