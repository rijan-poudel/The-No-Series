import { plans } from "../src/editorial/publisher-pages.ts";

for (const [bank, plan] of Object.entries(plans)) {
  const url = plan.pages[0];
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
    });
    console.log(bank, response.status, response.headers.get("content-type"));
    await response.body?.cancel();
  } catch (error) {
    const cause = (error as Error).cause as
      | (NodeJS.ErrnoException & { errors?: NodeJS.ErrnoException[] })
      | undefined;
    console.log(
      bank,
      cause?.code ?? (error as Error).name,
      cause?.errors?.map((e) => e.code),
    );
  }
}
