import { expect, test } from "@playwright/test";

test("production ignores the demo flag, preserves redirects, and stays private", async ({
  page,
  request,
}) => {
  const readiness = await request.get("/api/v1/readiness");
  expect(readiness.status()).toBe(503);
  expect(readiness.headers()["cache-control"]).toBe("no-store");
  expect(await readiness.json()).toEqual({ status: "unseeded" });
  const refresh = await request.get("/api/v1/notices/refresh");
  expect(refresh.status()).toBe(401);
  expect(refresh.headers()["cache-control"]).toBe("no-store");
  const root = await request.get("/");
  expect(root.url()).toContain("/en/money");

  // Legacy route redirects work
  await page.goto("/en/money/fixed-deposits/compare");
  await expect(page).toHaveURL(/\/en\/money\/fixed-deposits$/);
  await expect(
    page.getByRole("heading", {
      name: "Dated notice observations (pending review)",
    }),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(/fictional data|alder example/i)).toHaveCount(0);
  expect(page.url()).not.toContain("100000");
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);

  await page.goto("/en/money/best-for");
  await expect(page).toHaveURL(
    /\/en\/money\/fixed-deposits\?term=12&payout=maturity/,
  );

  // Dollar cards answer-first + filter + estimator
  await page.goto("/en/money/dollar-cards?fee=issuance&form=virtual");
  await expect(
    page.getByRole("heading", { name: "Pay in dollars" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Per payment" }).click();
  const everestRow = page
    .locator(".rank-row")
    .filter({ hasText: "Everest Bank" });
  await everestRow.getByRole("button", { name: /Details & source/i }).click();
  await expect(
    everestRow.getByText("Each payment", { exact: true }),
  ).toBeVisible();
  await expect(
    everestRow.getByText("Minimum USD 1.00", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Reload / top-up" }).click();
  await expect(page.locator(".rank-row").first()).toBeVisible();
  await page.getByRole("button", { name: "Renewal" }).click();
  await expect(page.locator(".rank-row").first()).toBeVisible();

  // Merged Coverage + 37-Bank Directory (with /banks redirect)
  await page.goto("/en/money/banks");
  await expect(page).toHaveURL(/\/en\/money\/coverage$/);
  await expect(page.locator(".bank-card")).toHaveCount(37);
  await page.getByRole("button", { name: /Commercial/ }).click();
  await expect(page.locator(".bank-card")).toHaveCount(20);
  await page.getByRole("searchbox").fill("NMB");
  const suggestion = page
    .locator(".bank-suggestions")
    .getByRole("link", { name: "NMB Bank" });
  await expect(suggestion).toBeVisible();
  await page.getByRole("searchbox").press("ArrowDown");
  await expect(suggestion).toBeFocused();
  await suggestion.press("Enter");
  await expect(page.getByText("Each time you add funds")).toBeVisible();
  await expect(
    page.getByText("Cross-border transaction", { exact: true }),
  ).toBeVisible();
  const evidence = page
    .getByRole("region", { name: "Dollar card fees" })
    .locator("details")
    .filter({
      has: page.locator("summary").filter({ hasText: "See sources" }),
    });
  await expect(
    evidence.getByRole("link", { name: /September 2026 tariff/ }),
  ).toHaveCount(0);
  await evidence.getByText("See sources", { exact: true }).click();
  await expect(
    evidence.getByRole("link", { name: /September 2026 tariff/ }),
  ).toBeVisible();

  // Mobile banking + PIN reset + narrow Nepali layout
  await page.goto("/en/money/mobile-banking");
  // The lead rests on a schedule dated Shrawan 2082 with no recorded check,
  // so it says so and shows its age on the real clock.
  const leadDate = page.locator(".headline-answer-card .headline-checked");
  await expect(leadDate).toContainText("Published: Shrawan 2082 ·");
  await expect(page.locator(".headline-answer-card .headline-aged")).toHaveText(
    /(months|years) ago/,
  );
  // A schedule dated only to a month keeps that precision and carries its age.
  await page.goto(
    "/en/money/mobile-banking?view=everyday&atm=12&bank=nic-asia",
  );
  await expect(leadDate).toHaveText(/^Published: Sept 2026 · \d+ months? ago$/);
  await page.goto(
    "/ne/money/mobile-banking?view=everyday&atm=12&bank=nic-asia",
  );
  await expect(leadDate).toHaveText(/^प्रकाशित: सेप्टेम्बर २०२६ · /);
  await page.goto("/en/money/mobile-banking");
  await page.getByRole("button", { name: "Registration" }).click();
  await expect(page.locator(".headline-answer-card")).toContainText("NPR 0.00");
  const nepalRow = page.locator("#mobile-fees-nepal");
  await nepalRow.getByRole("button", { name: /Details & source/i }).click();
  await expect(
    nepalRow.getByText("Renew one account for a year"),
  ).toBeVisible();
  await expect(
    nepalRow.getByText("Reset your PIN", { exact: true }),
  ).toBeVisible();

  const everestMobileRow = page.locator("#mobile-fees-everest");
  await everestMobileRow
    .getByRole("button", { name: /Details & source/i })
    .click();
  await expect(everestMobileRow.getByText("Reset your own PIN")).toBeVisible();
  await expect(
    everestMobileRow.getByText("Reset your PIN at a branch"),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ne/money/mobile-banking");
  await expect(
    page.getByRole("heading", { name: "मोबाइलबाट बैंकिङ गर्नुहोस्" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  await page.goto("/ne/money/dollar-cards?fee=issuance&form=virtual");
  await expect(
    page.getByRole("heading", { name: "डलरमा भुक्तानी गर्नुहोस्" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  const sample = await request.get(
    "/en/money/fixed-deposits/sources/alder-rate",
  );
  expect(sample.status()).toBe(404);
  const invalid = await request.post("/api/v1/compare/fixed-deposits", {
    data: { amount: "100000" },
  });
  expect(invalid.status()).toBe(400);
  const large = await request.post("/api/v1/compare/fixed-deposits", {
    data: { amount: "1".repeat(2200) },
  });
  expect(large.status()).toBe(413);
});

test("bank comparison preserves source scope, missing fees, and works via searchable picker", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/money/banks/everest");
  await page
    .locator("main")
    .getByRole("link", { name: "Compare banks" })
    .click();
  await expect(page).toHaveURL(/\/en\/money\/compare\?a=everest/);
  await expect(page.getByRole("button", { name: /First bank/i })).toContainText(
    "Everest Bank",
  );

  await page
    .getByLabel("What do you want to compare?")
    .selectOption("mobileBankingFees");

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
  await page.getByRole("button", { name: "Compare banks" }).click();

  const row = page.getByRole("row", {
    name: /Mobile banking fees · Compare PIN reset fees/,
  });
  await expect(row.getByText("Reset your PIN at a branch")).toBeVisible();
  await expect(row.getByText("NPR 75.00")).toBeVisible();
  await expect(
    page
      .getByRole("table", { name: "Compare banks" })
      .getByText("Unconfirmed")
      .first(),
  ).toBeVisible();

  await page.getByRole("link", { name: "नेपाली" }).click();
  await expect(page.getByRole("table", { name: "बैंक तुलना" })).toContainText(
    "शाखाबाट पिन रिसेट गर्दा",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});

test("reader can reopen the same filtered comparison from its copied link", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("Clipboard unavailable");
        },
      },
    }),
  );
  // Also tests legacy /banks/compare redirect
  await page.goto(
    "/en/money/banks/compare?a=nmb&b=nic-asia&product=dollarCardFees",
  );
  await expect(page).toHaveURL(
    /\/en\/money\/compare\?a=nmb&b=nic-asia&product=dollarCardFees/,
  );
  await page.getByRole("link", { name: /Missing details/ }).click();
  const table = page.getByRole("table", { name: "Compare banks" });
  await expect(table).toContainText("Renewal");
  await expect(table).not.toContainText("Issuance");
  await page.getByRole("button", { name: "Copy comparison link" }).click();
  const field = page.getByLabel("Select and copy this link");
  await expect(field).toBeFocused();
  await page.goto(await field.inputValue());
  await expect(
    page.getByRole("link", { name: /Missing details/ }),
  ).toHaveAttribute("aria-current", "page");
});

test("savings minimum check and everyday fee estimator work via unified routes and redirects", async ({
  page,
}) => {
  await page.goto("/en/money/savings?bank=nepal");
  await page.getByPlaceholder("Planned balance in NPR (optional)").fill("४९९");
  await page.getByRole("button", { name: "Show accounts" }).click();
  await expect(
    page.getByText("Below the listed minimum").first(),
  ).toBeVisible();

  // Redirect from /usage-cost -> /mobile-banking?view=everyday
  await page.goto("/en/money/usage-cost?bank=nepal-sbi");
  await expect(page).toHaveURL(
    /\/en\/money\/mobile-banking\?view=everyday&bank=nepal-sbi/,
  );
  await page.getByLabel("Include annual mobile banking renewal").check();
  await page.getByRole("button", { name: "Calculate fees" }).click();
  await expect(page.getByText("NPR 380.00").first()).toBeVisible();
});

test("everyday drip fees, dollar-card scenario estimator, and problem resolution stay narrow-screen clean", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/en/money/mobile-banking?view=everyday&bank=laxmi-sunrise");
  await page.getByLabel("Include annual mobile banking renewal").check();
  await page.getByLabel("Include debit card annual fee or installment").check();
  await page.getByLabel("Include debit card e-commerce annual fee").check();
  await page.getByRole("button", { name: "Calculate fees" }).click();
  await expect(page.getByText("NPR 830.00").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  await page.goto("/en/money/dollar-cards");
  await page.getByRole("tab", { name: "Year-1 cost estimator" }).click();
  await page.getByRole("button", { name: "Estimate card costs" }).click();
  await expect(page.getByText("USD 18.00").first()).toBeVisible();
  await expect(page.getByText("NPR 1,900.00").first()).toBeVisible();
  await page
    .getByText("NRB rules, switching banks & payments above USD 500", {
      exact: true,
    })
    .click();
  await expect(page.getByText(/One prepaid dollar card per PAN/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  await page.goto("/ne/money/resolve");
  await expect(
    page.getByRole("heading", {
      name: "बैंकिङ समस्या र राष्ट्र बैंक गुनासो गाइड",
    }),
  ).toBeVisible();
  await page
    .getByText("एटीएमबाट पैसा ननिस्की खाताबाट रकम काटियो", { exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/एटीएम रसिद वा एसएमएस कटौती/)).toBeVisible();
  await page.getByRole("button", { name: "लागत र फाइदा जाँच्नुहोस्" }).click();
  await page
    .getByRole("button", { name: "अग्रिम शुल्क अनुमान गर्नुहोस्" })
    .click();
  await expect(page.locator("#loan-upfront-heading")).toBeVisible();
  await expect(page.locator("#loan-catches")).toBeVisible();
  await expect(page.locator("#grievance-directory")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  await page.goto("/en/money/banks/citizens");
  await expect(
    page.getByRole("link", { name: /Grievance portal/ }),
  ).toBeVisible();
});

test("agents explorer runs live MCP tool calls over HTTP", async ({ page }) => {
  await page.goto("/en/money/agents");
  await expect(
    page.getByRole("heading", { name: "Agent access" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Run MCP tool" }).click();
  await expect(page.locator(".playground-output").first()).toContainText(
    "Everest Bank",
  );
});

test("branch search works via footer Branches & Help link on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ne/money");
  await page
    .locator("footer")
    .getByRole("link", { name: "शाखा र सहायता" })
    .click();
  await expect(page).toHaveURL(/\/ne\/money\/branches$/);
  await page.getByRole("searchbox").fill("एनएमबी pokhara");
  await page.getByRole("searchbox").press("Enter");
  const rows = page.locator("#branch-results tbody tr");
  await expect(rows.first()).toContainText("NMB Bank");
  await expect(rows.first()).toContainText(/pokhara/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});

test("methodology explains Checked, Published and Effective in both scripts on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/en/money/methodology");
  await expect(
    page.getByText(/Checked is the day a page was read on the bank's site/),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  await page.goto("/ne/money/methodology");
  await expect(
    page.getByText(/जाँचिएको भनेको बैंकको साइटमा पृष्ठ पढिएको दिन हो/),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
