import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function checkA11y(page: Page) {
  await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const tool = (
      window as unknown as {
        axe: {
          run: (
            options: unknown,
          ) => Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
        };
      }
    ).axe;
    return (
      await tool.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
        },
      })
    ).violations.map(({ id, nodes }) => `${id} (${nodes.length})`);
  });
  expect(violations).toEqual([]);
}

test("Stitch 5-screen light-only suite: 100vh hub, a11y, real data & mobile", async ({
  page,
}, info) => {
  // Verify Hub fits cleanly inside 100vh with ZERO vertical scrolling at common laptop/desktop sizes
  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/money");
    await page.evaluate(() => document.fonts.ready);
    const dims = await page.evaluate(() => ({
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    }));
    expect(dims.scrollH, `vertical scroll at ${width}x${height}`).toBeLessThanOrEqual(dims.innerH + 1);
    expect(dims.scrollW, `horizontal scroll at ${width}x${height}`).toBeLessThanOrEqual(dims.innerW + 1);
  }

  // Light-only check (no theme toggle anywhere)
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/money");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("button", { name: /Theme/i })).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "What do you need to do with your money?",
    }),
  ).toBeVisible();
  await expect(page.locator(".st-task-card")).toHaveCount(3);
  await expect(page.locator(".st-duel-dock")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("7.10%");
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("01-hub-1280x720.png") });

  // Open live duel popover + Escape closes
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.locator("#duel-result-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#duel-result-popover")).toBeHidden();

  // Also ensure prefers-color-scheme: dark still renders crisp light theme
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(242, 242, 244)");
  await page.emulateMedia({ colorScheme: "light" });

  // 2. Park Money
  await page.goto("/money/fixed-deposits?term=12&payout=maturity");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Park money" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Theme/i })).toHaveCount(0);
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);

  // 3. Pay in Dollars
  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Pay in dollars" })).toBeVisible();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);

  // 4. Bank From My Phone
  await page.goto("/money/mobile-banking");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Bank from my phone" })).toBeVisible();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);

  // 5. Compare 2 Banks
  await page.goto("/money/compare?a=everest&b=nepal-sbi");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Compare any 2 banks" })).toBeVisible();
  await expect(page.locator(".st-matrix-row")).toHaveCount(8);
  await expect(page.locator("body")).not.toContainText("NaN");
  await checkA11y(page);

  // Mobile 390px + reduced motion + zero horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const slug of [
    "",
    "/fixed-deposits?term=12&payout=maturity",
    "/dollar-cards?fee=issuance&form=virtual",
    "/mobile-banking",
    "/compare?a=everest&b=nepal-sbi",
  ]) {
    await page.goto(`/money${slug}`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, `/money${slug}`).toBeLessThanOrEqual(1);
  }
});
