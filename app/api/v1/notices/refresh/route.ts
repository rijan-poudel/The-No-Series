import { createHash, timingSafeEqual } from "node:crypto";
import { liveNotices } from "../../../../../src/data/live-notices";

// Compare fixed-length digests so the answer does not depend on where the
// presented token first differs from the secret.
const digest = (value: string) => createHash("sha256").update(value).digest();
const authorized = (header: string | null, secret: string) =>
  header !== null &&
  timingSafeEqual(digest(header), digest("Bearer " + secret));

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const secret = process.env.CRON_SECRET;
  if (!secret || !authorized(request.headers.get("authorization"), secret))
    return new Response(null, { status: 401, headers });
  const notices = await liveNotices();
  return Response.json(
    { available: notices.length },
    {
      status: notices.length ? 200 : 503,
      headers,
    },
  );
}
