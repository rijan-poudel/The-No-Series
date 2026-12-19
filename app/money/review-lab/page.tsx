import { pageMetadata } from "../../../src/ui/page-metadata";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return pageMetadata({
    title: "reviewTitle",
    description: "reviewDescription",
  });
}

export default async function ReviewLabRoute(props: {
  params: Promise<{}>;
  searchParams: Promise<{ step?: string | string[] }>;
}) {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.MONEY_DEMO === "1" &&
    !process.env.VERCEL
  ) {
    const { ReviewLab } = await import("../../../src/ui/review-lab");
    return ReviewLab(props);
  }
  notFound();
}
