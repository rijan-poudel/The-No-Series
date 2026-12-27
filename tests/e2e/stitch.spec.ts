import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function checkA11y(page: Page) {
  await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const tool = (
      window as unknown as {
        axe: {
          run: (options: unknown) => Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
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

test("Stitch 5-screen suite: visual captures, a11y, real data, bilingual, narrow & dark mode", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  // 1. No Money Hub
  await page.goto("/en/money");
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole("heading", {
      name: "What do you need to do with your money?",
    }),
  ).toBeVisible();
  await expect(page.locator(".st-task-card")).toHaveCount(3);
  await expect(page.locator(".st-duel-dock")).toBeVisible();
  // Verify NO fake Stitch placeholder 7.10% leaked in
  await expect(page.locator("body")).not.toContainText("7.10%");
  // Open live duel popover via click
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.locator("#duel-result-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#duel-result-popover")).toBeHidden();
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("01-hub-desktop.png"), fullPage: true });

  // 2. Park Money
  await page.goto("/en/money/fixed-deposits?term=12&payout=maturity");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Park money" })).toBeVisible();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await expect(page.locator(".st-group-row")).toHaveCount(12);
  await page.getByRole("button", { name: "Show all 37" }).click();
  await expect(page.locator(".st-group-row")).toHaveCount(37);
  // Switch to real Savings tab
  await page.getByRole("button", { name: "Savings" }).click();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);
  await page.goto("/en/money/fixed-deposits?term=12&payout=maturity");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath("02-park-money-desktop.png"), fullPage: true });

  // 3. Pay in Dollars
  await page.goto("/en/money/dollar-cards?fee=issuance&form=virtual");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Pay in dollars" })).toBeVisible();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("03-dollar-cards-desktop.png"), fullPage: true });

  // 4. Bank From My Phone
  await page.goto("/en/money/mobile-banking");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Bank from my phone" })).toBeVisible();
  await expect(page.locator(".st-podium-card")).toHaveCount(3);
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("04-mobile-banking-desktop.png"), fullPage: true });

  // 5. Compare 2 Banks
  await page.goto("/en/money/compare?a=everest&b=nepal-sbi");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: "Compare any 2 banks" })).toBeVisible();
  await expect(page.locator(".st-matrix-row")).toHaveCount(8);
  await expect(page.locator("body")).not.toContainText("NaN");
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("05-compare-desktop.png"), fullPage: true });

  // Nepali mobile 390px + reduced motion + zero horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [slug, name] of [
    ["", "06-hub-ne-mobile.png"],
    ["/fixed-deposits?term=12&payout=maturity", "07-park-ne-mobile.png"],
    ["/dollar-cards?fee=issuance&form=virtual", "08-dollar-ne-mobile.png"],
    ["/mobile-banking", "09-mobile-ne-mobile.png"],
    ["/compare?a=everest&b=nepal-sbi", "10-compare-ne-mobile.png"],
  ] as const) {
    await page.goto(`/ne/money${slug}`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, `/ne/money${slug}`).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath(name), fullPage: true });
  }

  // Dark mode desktop check on hub & compare
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/money");
  await page.evaluate(() => document.fonts.ready);
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("11-hub-dark.png"), fullPage: true });

  await page.goto("/en/money/compare?a=nabil&b=global-ime");
  await page.evaluate(() => document.fonts.ready);
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("12-compare-dark.png"), fullPage: true });
});
