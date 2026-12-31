import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function checkA11y(page: Page) {
  await page.evaluate(async () => {
    const anims = document.getAnimations?.() ?? [];
    await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
  });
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

async function checkCleanCopy(page: Page, route: string) {
  const text = await page.evaluate(() => document.body.innerText);
  expect(text, `No NaN on ${route}`).not.toMatch(/\bNaN\b/);
  expect(text, `No placeholder 7.10% on ${route}`).not.toContain("7.10%");
  expect(text, `No Devanagari on ${route}`).not.toMatch(/[\u0900-\u097F]/);
  expect(text, `No raw Unicode arrows on ${route}`).not.toMatch(/[→←↔↗]/);
  await expect(
    page.locator("header.site-header"),
    `No navbar on ${route}`,
  ).toHaveCount(0);
  await expect(
    page.locator("footer.st-footer"),
    `No site footer on ${route}`,
  ).toHaveCount(0);
}

test("Borderless editorial 11-screen suite: 100vh hub, zero fluff, filters, a11y & mobile", async ({
  page,
}, info) => {
  // 1. Hub fits cleanly inside 100vh with zero scroll on desktop viewports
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
    expect(
      dims.scrollH,
      `vertical scroll at ${width}x${height}`,
    ).toBeLessThanOrEqual(dims.innerH + 1);
    expect(
      dims.scrollW,
      `horizontal scroll at ${width}x${height}`,
    ).toBeLessThanOrEqual(dims.innerW + 1);
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/money");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { name: /No\s*Money/ })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "What do you need to do with your money?",
  );
  await expect(page.locator(".st-task-card")).toHaveCount(3);
  await expect(page.locator(".st-duel-dock")).toBeVisible();
  await checkCleanCopy(page, "/money");
  await checkA11y(page);
  await page.screenshot({ path: info.outputPath("01-hub-1280x720.png") });

  // Hub duel popover + swap + Escape close
  await page.getByRole("button", { name: "Swap banks" }).click();
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.locator("#duel-result-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#duel-result-popover")).toBeHidden();

  // Enforce light-only even under OS dark preference
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(bg).toBe("rgb(242, 242, 244)");
  await page.emulateMedia({ colorScheme: "light" });

  // All 10 inner screens + /agents
  const routes: [string, string][] = [
    ["/fixed-deposits?term=12&payout=maturity", "02-park-money.png"],
    ["/savings", "03-savings.png"],
    ["/dollar-cards?fee=issuance&form=virtual", "04-dollar-cards.png"],
    ["/mobile-banking", "05-mobile-banking.png"],
    ["/compare?a=everest&b=nepal-sbi", "06-compare.png"],
    ["/banks/adbl", "07-bank-detail-adbl.png"],
    ["/branches", "08-branches.png"],
    ["/coverage", "09-coverage.png"],
    ["/resolve", "10-resolve.png"],
    ["/methodology", "11-methodology.png"],
    ["/agents", "12-agents.png"],
  ];

  for (const [slug, shot] of routes) {
    await page.goto(`/money${slug}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(
      page.locator(".st-back-row"),
      `back row on ${slug}`,
    ).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
    await checkCleanCopy(page, `/money${slug}`);
    await checkA11y(page);
    await page.screenshot({ path: info.outputPath(shot), fullPage: true });
  }

  // Interactive filter & zero-lag term/compare switching checks
  await page.goto("/money/fixed-deposits?term=12&payout=maturity");
  const startTerm = Date.now();
  await page.getByRole("button", { name: "6m FD" }).click();
  await expect(page.getByRole("button", { name: "6m FD" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/term=6/);
  await page.getByRole("button", { name: "3m FD" }).click();
  await expect(page.getByRole("button", { name: "3m FD" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/term=3/);
  await page.getByRole("button", { name: "12m FD" }).click();
  await expect(page.getByRole("button", { name: "12m FD" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/term=12/);
  expect(
    Date.now() - startTerm,
    "term switches should be instant client-side",
  ).toBeLessThan(2000);
  await page.getByRole("button", { name: "Savings" }).click();
  await expect(page.locator(".st-dir-bar-foot")).toContainText("Showing 12 of");
  await page.getByRole("button", { name: /Show all/ }).click();
  await expect(page.locator(".st-dir-bar-foot")).toContainText(
    "Showing 29 of 29",
  );

  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await page.getByLabel("Issuance fee tier").selectOption("500");
  await page.getByLabel("Free reload").check();
  await expect(page.locator(".st-dir-surface")).toBeVisible();

  await page.goto("/money/branches");
  await page.getByLabel("Filter by coverage area").selectOption("regional");
  await expect(page.locator(".st-dir-surface")).toContainText("Regional");

  await page.goto("/money/resolve#fd-premature");
  await expect(page.locator("#fd-premature")).toHaveAttribute("open", "");

  await page.goto("/money/compare?a=everest&b=nepal-sbi");
  await expect(page.locator(".st-matrix-row")).toHaveCount(8);
  await page.getByRole("button", { name: "Swap banks" }).click();
  await page.waitForURL(/a=nepal-sbi&b=everest/);

  // Invalid product slug returns 404 instead of blank 200
  const badProd = await page.goto("/money/not-a-real-product");
  expect(badProd?.status()).toBe(404);

  // Mobile 390px + reduced motion + zero horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const slug of [
    "",
    "/fixed-deposits?term=12&payout=maturity",
    "/savings",
    "/dollar-cards?fee=issuance&form=virtual",
    "/mobile-banking",
    "/compare?a=everest&b=nepal-sbi",
    "/banks/adbl",
    "/branches",
    "/coverage",
    "/resolve",
    "/methodology",
    "/agents",
  ]) {
    await page.goto(`/money${slug}`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow, `/money${slug} mobile overflow`).toBeLessThanOrEqual(1);
    if (slug === "") {
      await page.screenshot({
        path: info.outputPath("13-hub-mobile.png"),
        fullPage: true,
      });
    }
    if (slug === "/compare?a=everest&b=nepal-sbi") {
      await page.screenshot({
        path: info.outputPath("14-compare-mobile.png"),
        fullPage: true,
      });
    }
  }
});
