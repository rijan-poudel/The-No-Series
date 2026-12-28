import { notFound, redirect } from "next/navigation";
import { productSchema } from "../../../../src/domain/model";

export default async function LegacyComparison({
  params,
}: {
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  const parsed = productSchema.safeParse(product);
  if (!parsed.success) notFound();
  redirect("/money/" + parsed.data);
}
