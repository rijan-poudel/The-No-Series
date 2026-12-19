import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function BestForRedirect() {
  redirect("/money/fixed-deposits?term=12&payout=maturity");
}
