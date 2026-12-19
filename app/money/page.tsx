import { marketSummary } from "../../src/data/market";
import { pageMetadata } from "../../src/ui/page-metadata";
import { MoneyHome } from "../../src/ui/home";

// The homepage reads only the checked-in register, so it is rendered once and
// refreshed hourly rather than on every visit.
export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/money",
    title: "homeTitle",
    description: "homeIntro",
  });
}

export default async function Money() {
  return (
    <MoneyHome bankCount={marketSummary.institutions.total} />
  );
}
