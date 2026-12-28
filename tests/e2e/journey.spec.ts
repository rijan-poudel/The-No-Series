import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function accessibility(page: Page) {
  await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const tool = (
      window as unknown as {
        axe: {
          run: (options: unknown) => Promise<{ violations: { id: string }[] }>;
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
    ).violations.map(({ id }) => id);
  });
  expect(violations).toEqual([]);
}

test("homepage asks one question and leads to pre-filtered answer-first FD results", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/money");

  await expect(
    page.getByRole("heading", {
      name: "What do you need to do with your money?",
    }),
  ).toBeVisible();

  // Header has logo + max 3 nav items (Compare, How we rank, EN|ने toggle)
  const headerLinks = page.locator("header nav a");
  await expect(headerLinks).toHaveCount(3);
  await expect(page.locator(".no-wordmark").first()).toHaveText("No");

  // 3 intent cards
  const intents = page.locator(".intent-stage a.intent-tile");
  await expect(intents).toHaveCount(3);

  // Footer trust strip
  await expect(page.locator("footer")).toContainText(
    "independent of the banks it compares",
  );
  await expect(page.locator("footer")).toContainText("37 banks");

  await accessibility(page);

  // Click Park money -> pre-filtered 12m maturity FD results
  await page.getByRole("link", { name: /Park money/i }).click();
  await expect(page).toHaveURL(
    /\/en\/money\/fixed-deposits\?term=12&payout=maturity/,
  );

  // Answer-first headline card + SVG chart + ranked rows
  const headline = page.locator(".headline-answer-card");
  await expect(headline).toBeVisible();
  await expect(headline).toContainText("Ember Example");
  await expect(headline.locator("time[datetime]")).toBeVisible();
  await expect(page.locator(".bar-chart")).toBeVisible();

  // Expand a ranked row to inspect sources and evidence
  const firstRow = page.locator(".rank-row").first();
  await firstRow.getByRole("button", { name: /Details & source/i }).click();
  await expect(firstRow.getByText(/Deposit from/i)).toBeVisible();
  await firstRow.getByRole("link", { name: "Annual interest rate" }).click();
  await expect(
    page.getByRole("heading", { name: "Annual interest rate" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("heading", { name: "Park money" })).toBeVisible();
});

test("Nepali mobile retains filters, checks contrast/overflow, and switches language", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/money/fixed-deposits?term=12&payout=maturity");

  await expect(page.getByRole("link", { name: "३म" })).toBeVisible();
  await page.getByRole("link", { name: "३म" }).click();
  await expect(page).toHaveURL(/\/ne\/money\/fixed-deposits\?term=3/);
  // Secondary verification explanation is hidden inside the (i) info icon until clicked
  await expect(
    page.getByText("यो छनोटका लागि कुनै विकल्प अझै पुष्टि भएको छैन।"),
  ).toBeHidden();
  await page.locator(".headline-answer-card .info-tip-trigger").click();
  await expect(
    page.getByText("यो छनोटका लागि कुनै विकल्प अझै पुष्टि भएको छैन।"),
  ).toBeVisible();

  // Language switch preserves route + query
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/money\/fixed-deposits\?term=3/);
  await accessibility(page);

  await page.setViewportSize({ width: 320, height: 800 });
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("dollar card results filter cleanly by fee type and format", async ({
  page,
}) => {
  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await expect(
    page.getByRole("heading", { name: "Pay in dollars" }),
  ).toBeVisible();
  const headline = page.locator(".headline-answer-card");
  await expect(headline).toBeVisible();

  await page.getByRole("button", { name: "Reload / top-up" }).click();
  await expect(page.locator(".rank-row").first()).toBeVisible();
  await page.getByRole("button", { name: "Per payment" }).click();
  await expect(page.locator(".rank-row").first()).toBeVisible();
});

test("fee groups share amounts and park money omits summary metadata", async ({
  page,
}) => {
  await page.goto("/money/fixed-deposits?term=3&payout=maturity");
  await expect(page.locator(".st-ed-meta")).toHaveCount(0);

  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await page.getByLabel("Issuance fee tier").selectOption("500");

  const group = page.locator(".st-fee-group");
  await expect(group).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Issuance fees", exact: true }),
  ).toBeVisible();
  await expect(group.locator(".st-fee-group-title")).toContainText("NPR 500");
  await expect(group.getByText("Issuance", { exact: true })).toHaveCount(0);

  for (const event of ["Reload", "Renewal"]) {
    await page.getByRole("button", { name: event, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: event + " fees", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".st-fee-group").first()).toBeVisible();
    await expect(
      page.locator(".st-fee-group .st-row-mobile-label"),
    ).toHaveCount(0);
  }
});

test("two-slot searchable bank picker operates by keyboard and compares two banks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/money/compare");

  // Open first bank slot
  const slotA = page.getByRole("button", { name: /First bank/i });
  await slotA.click();
  const searchA = page.getByRole("combobox", {
    name: /Search by name or code/i,
  });
  await searchA.fill("Everest");
  await searchA.press("Enter");
  await expect(slotA).toContainText("Everest Bank");

  // Open second bank slot and check Everest is disabled
  const slotB = page.getByRole("button", { name: /Second bank/i });
  await slotB.click();
  await expect(
    page.getByRole("option", { name: /Everest Bank/i }),
  ).toHaveAttribute("aria-disabled", "true");
  const searchB = page.getByRole("combobox", {
    name: /Search by name or code/i,
  });
  await searchB.fill("Nepal SBI");
  await searchB.press("Enter");
  await expect(slotB).toContainText("Nepal SBI Bank");

  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page).toHaveURL(/\/en\/money\/compare\?a=everest&b=nepal-sbi/);
  await expect(page.locator("#results")).toBeVisible();
  await expect(page.locator(".bar-chart")).toBeVisible();
  await accessibility(page);
});

test("local review walkthrough shows changed and disputed outcomes", async ({
  page,
}) => {
  await page.goto("/money/coverage");
  await page.getByRole("link", { name: "Source review walkthrough" }).click();
  await expect(
    page.getByRole("heading", { name: "Candidate ready" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Simulate first review" }).click();
  await page.getByRole("link", { name: "Simulate independent review" }).click();
  await page.getByRole("link", { name: "Publish demo release" }).click();
  await expect(
    page.getByRole("heading", { name: /published/i }).first(),
  ).toBeVisible();
});

test("capture desktop, 390px mobile, dark mode, and Nepali screenshots", async ({
  page,
}, info) => {
  async function capture(name: string) {
    await page.evaluate(() => document.fonts.ready);
    const font = await page.locator("h1").evaluate((heading) => {
      const family = getComputedStyle(heading)
        .fontFamily.split(",")[0]
        .replace(/["']/g, "")
        .trim();
      return {
        family,
        loaded: [...document.fonts].some(
          (face) =>
            face.family.replace(/["']/g, "") === family &&
            face.status === "loaded",
        ),
      };
    });
    expect(font).toEqual({
      family:
        (await page.locator("html").getAttribute("lang")) === "ne"
          ? "Noto Sans Devanagari Variable"
          : "Plus Jakarta Sans Variable",
      loaded: true,
    });
    await page.screenshot({ path: info.outputPath(name + ".png") });
  }

  // Desktop 1366x900
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/en/money");
  await capture("home");

  await page.goto("/ne/money");
  await capture("desktop-ne-home");

  // Dark mode desktop
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en/money");
  await capture("desktop-dark-home");
  await page.emulateMedia({ colorScheme: "light" });

  // FD Results + Headline Card
  await page.goto("/money/fixed-deposits?term=12&payout=maturity");
  await expect(page.getByText(/fictional data/i).first()).toBeVisible();
  await capture("demo-fd-results");
  await page
    .locator(".headline-answer-card")
    .screenshot({ path: info.outputPath("demo-fd-card.png") });

  // Dollar Cards Results
  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await capture("dollar-cards-results");

  // Compare tool with two selected banks (capture picker + chart)
  await page.goto("/money/compare?a=everest&b=nepal-sbi");
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture("compare-tool");

  // 390x844 Mobile (EN, NE, Dark)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/en/money");
  await capture("mobile-en-home");

  await page.goto("/ne/money");
  await capture("mobile-ne-home");

  await page.goto("/money/fixed-deposits?term=12&payout=maturity");
  await expect(
    page.locator(".headline-answer-card time").first(),
  ).toHaveAttribute("datetime", "2026-11-23");
  await expect(
    page.locator(".headline-answer-card time").first(),
  ).toContainText("२०८३");
  await capture("mobile-ne-results");
  await capture("mobile-ne");

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/money/dollar-cards?fee=issuance&form=virtual");
  await capture("mobile-dark-results");
});

test("homepage navigation fits both scripts and exposes keyboard focus at each width", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const locale of ["en", "ne"]) {
    await page.goto("/" + locale + "/money");
    await page.evaluate(() => document.fonts.ready);
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const skip = page.locator("a.skip");
      await skip.focus();
      await page.keyboard.press("Tab");
      const brand = page.locator("header a.brand-link");
      await expect(brand).toBeFocused();
      expect(
        await brand.evaluate((el) => {
          const style = getComputedStyle(el);
          return [
            style.outlineStyle,
            style.outlineWidth,
            style.transitionDuration,
            document.documentElement.scrollWidth,
          ];
        }),
      ).toEqual(["solid", "3px", "0s", width]);
    }
  }
});

test("reference pages stay narrow with their disclosures closed and open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "ne"]) {
    for (const path of [
      "/agents",
      "/resolve",
      "/coverage",
      "/banks/citizens",
      "/branches",
      "/compare?a=everest&b=nepal-sbi",
    ]) {
      await page.goto("/" + locale + "/money" + path);
      const overflow = () =>
        page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(await overflow(), locale + path + " closed").toBeLessThanOrEqual(
        1,
      );
      // Opened by the reader, one disclosure at a time
      const summaries = page.locator("details > summary:visible");
      const count = await summaries.count();
      for (let index = 0; index < count; index++) {
        await summaries.nth(index).click();
      }
      expect(await page.locator("details[open]").count()).toBe(count);
      expect(await overflow(), locale + path + " open").toBeLessThanOrEqual(1);
    }
  }
});

test("every page with fictional figures says so in a demo build", async ({
  page,
}) => {
  for (const path of [
    "/fixed-deposits?term=12&payout=maturity",
    "/savings",
    "/dollar-cards?fee=issuance&form=virtual",
    "/mobile-banking",
    "/compare?a=everest&b=nepal-sbi",
    "/banks/citizens",
  ]) {
    await page.goto("/en/money" + path);
    await expect(
      page.getByText("Fictional data · demonstration only"),
    ).toBeVisible();
  }
});

test("a cost check shows its result only once it has been run", async ({
  page,
}) => {
  await page.goto("/money/resolve");
  const results = page.locator("#debt-checks dl");
  await expect(page.locator("#debt-checks h3")).toHaveCount(3);
  await expect(results).toHaveCount(0);

  await page.locator("#debt-checks form").nth(1).getByRole("button").click();
  await expect(page).toHaveURL(/loan-swap-heading/);
  await expect(results).toHaveCount(1);
  // One fact per row
  await expect(results.first().locator(":scope > div")).toHaveCount(6);
  await expect(results.first()).toContainText("Months to break even");
  await expect(results.first()).toContainText("Total upfront switch cost");
});
