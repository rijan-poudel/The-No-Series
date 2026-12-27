import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { gzipSync } from "node:zlib";

process.env.NODE_ENV = "production";
process.env.MONEY_DEMO = "1";
const require = createRequire(import.meta.url);
require("next/dist/server/node-environment");
const {
  routeModule,
} = require("../.next/server/app/api/v1/compare/[product]/route.js");
const { POST } = routeModule.userland;
const base = "https://money.invalid/api/v1/compare/";
const scenario = {
  product: "fixed-deposits",
  amount: "१,००,०००",
  currency: "NPR",
  months: 12,
  payout: "any",
  customer: "individual",
};
function post(product, body, contentType = "application/json") {
  return POST(
    new Request(base + product, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": contentType },
    }),
    { params: Promise.resolve({ product }) },
  );
}

test("built API serves empty coverage even when demo is requested", async () => {
  const response = await post("fixed-deposits", scenario);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  const result = await response.json();
  assert.equal(result.status, "unavailable");
  assert.equal(result.demo, false);
  assert.equal(result.reviewed, 0);
  assert.deepEqual(result.groups, []);
  const cardResult = await post("dollar-cards", {
    product: "dollar-cards",
    channel: "app",
    reloads: 5,
    customer: "individual",
    account: "yes",
    years: 1,
    form: "any",
  });
  assert.equal((await cardResult.json()).status, "unavailable");
});

test("built API rejects malformed scenarios, wrong product, MIME and oversized bodies", async () => {
  assert.equal((await post("unknown", scenario)).status, 404);
  assert.equal(
    (await post("fixed-deposits", { ...scenario, months: 999 })).status,
    400,
  );
  assert.equal((await post("dollar-cards", scenario)).status, 400);
  assert.equal(
    (await post("fixed-deposits", scenario, "text/plain")).status,
    415,
  );
  assert.equal(
    (await post("fixed-deposits", { ...scenario, amount: "1".repeat(2200) }))
      .status,
    413,
  );
  const invalid = new Request(base + "fixed-deposits", {
    method: "POST",
    body: "{",
    headers: { "Content-Type": "application/json" },
  });
  assert.equal(
    (
      await POST(invalid, {
        params: Promise.resolve({ product: "fixed-deposits" }),
      })
    ).status,
    400,
  );
});

test("production JavaScript omits fixture and staged intake records", async () => {
  for (const directory of [".next/server", ".next/static"]) {
    const files = await readdir(directory, { recursive: true });
    for (const file of files.filter((name) => name.endsWith(".js"))) {
      const content = await readFile(join(directory, file), "utf8");
      const editorialRecord = content.match(
        /Alder Example|Basin Example|demo-2026-11-23-v1|Fictional withholding of|individual-normal-npr-12-months/,
      );
      assert(
        !editorialRecord,
        "Unpublished record in " +
          join(directory, file) +
          ": " +
          (editorialRecord?.[0] ?? ""),
      );
    }
  }
});

test("built bilingual pages render through Next's server without a listening port", async () => {
  const NextNodeServer = require("next/dist/server/next-server").default;
  const loadConfig = require("next/dist/server/config").default;
  const { PHASE_PRODUCTION_SERVER } = require("next/constants");
  const {
    createRequestResponseMocks,
  } = require("next/dist/server/lib/mock-request");
  const conf = await loadConfig(PHASE_PRODUCTION_SERVER, process.cwd());
  const server = new NextNodeServer({
    conf,
    dir: process.cwd(),
    dev: false,
    hostname: "localhost",
    port: 3000,
    customServer: false,
  });
  await server.prepare();
  const handler = server.getRequestHandler();
  async function render(url) {
    const chunks = [];
    const { req, res } = createRequestResponseMocks({
      url,
      method: "GET",
      headers: { host: "localhost:3000" },
      resWriter: (chunk) => {
        chunks.push(Buffer.from(chunk));
        return true;
      },
    });
    await handler(req, res);
    return {
      status: res.statusCode,
      location: res.getHeader("location"),
      html: Buffer.concat(chunks).toString("utf8"),
    };
  }
  // Verify redirects from merged legacy routes
  const legacyBanks = await render("/en/money/banks?q=NMB");
  assert.equal(legacyBanks.status, 307);
  assert.match(
    String(legacyBanks.location ?? ""),
    /\/en\/money\/coverage\?q=NMB/,
  );
  const legacyBestFor = await render("/en/money/best-for");
  assert.equal(legacyBestFor.status, 307);
  assert.match(
    String(legacyBestFor.location ?? ""),
    /\/en\/money\/fixed-deposits\?term=12&payout=maturity/,
  );
  const legacyUsage = await render(
    "/en/money/usage-cost?atm=12&mobile=yes&bank=nepal-sbi",
  );
  assert.equal(legacyUsage.status, 307);
  assert.match(
    String(legacyUsage.location ?? ""),
    /\/en\/money\/mobile-banking\?view=everyday/,
  );
  const legacyCompare = await render(
    "/en/money/banks/compare?a=everest&b=nepal-sbi",
  );
  assert.equal(legacyCompare.status, 307);
  assert.match(
    String(legacyCompare.location ?? ""),
    /\/en\/money\/compare\?a=everest&b=nepal-sbi/,
  );

  for (const locale of ["en", "ne"]) {
    const branches = await render(
      "/" + locale + "/money/branches?bank=nepal&q=pokhara",
    );
    assert.equal(branches.status, 200);
    assert.match(branches.html, /Pokhara City Office/);
    const savings = await render("/" + locale + "/money/savings?bank=sindhu");
    assert.equal(savings.status, 200);
    assert.match(savings.html, /interest-rate_sindhu/);
    const cost = await render(
      "/" +
        locale +
        "/money/mobile-banking?view=everyday&atm=12&mobile=yes&bank=nepal-sbi",
    );
    assert.equal(cost.status, 200);
    assert.match(cost.html, locale === "en" ? /380.00/ : /३८०.००/);
  }
  const overlap = await render("/en/money/banks/rastriya-banijya");
  assert.match(overlap.html, /published bands overlap/);
  const captured = await render("/en/money/banks/machhapuchchhre");
  assert.match(captured.html, /assets.machbank.com/);
  const savingsPair = await render(
    "/en/money/compare?product=savingsAccounts&a=nepal&b=sangrila&balance=४९९",
  );
  assert.equal(savingsPair.status, 200);
  const savingsTable =
    savingsPair.html.match(
      /<table[^>]*class="mobile-fee-table[^"]*"[\s\S]*?<\/table>/,
    )?.[0] ?? "";
  assert.match(savingsTable, /Below the listed minimum/);
  assert.match(savingsTable, /Meets the listed minimum/);
  assert.doesNotMatch(savingsTable, /PIN reset/);
  const pendingSavings = await render(
    "/ne/money/compare?product=savingsAccounts&a=karnali&b=adbl&balance=0",
  );
  assert.match(pendingSavings.html, /न्यूनतम मौज्दात पुष्टि हुन बाँकी/);
  const separateSources = await render(
    "/en/money/compare?product=savingsAccounts&a=everest&b=nepal-sbi&balance=500",
  );
  assert.match(separateSources.html, /nsbl.statebank\/deposit-schemes/);
  assert.ok(
    separateSources.html
      .replaceAll("\\u0026", "&")
      .includes(
        "a=everest&b=nepal-sbi&product=savingsAccounts&term=12&balance=500#results",
      ),
  );
  assert.match(separateSources.html, /Below the listed minimum/);
  assert.match(separateSources.html, /Meets the listed minimum/);
  const fit = await render("/en/money/savings?bank=sangrila&balance=0");
  assert.match(fit.html, /Meets the listed minimum/);
  const short = await render("/en/money/savings?bank=nepal&balance=499");
  assert.match(short.html, /Below the listed minimum/);
  const unknown = await render("/en/money/savings?bank=adbl&balance=500");
  assert.match(unknown.html, /Minimum unconfirmed/);
  const emptySavings = await render("/en/money/savings?bank=karnali");
  assert.match(emptySavings.html, /Savings terms await verification/);
  const invalidCost = await render(
    "/en/money/mobile-banking?view=everyday&atm=-1",
  );
  assert.match(invalidCost.html, /Enter a whole number/);
  const laxmiCost = await render(
    "/en/money/mobile-banking?view=everyday&atm=12&mobile=yes&debit=yes&ecom=yes&bank=laxmi-sunrise",
  );
  assert.equal(laxmiCost.status, 200);
  assert.match(laxmiCost.html, /830\.00/);
  const cardScenario = await render(
    "/en/money/dollar-cards?cform=virtual&cchannel=app&creloads=4&cpayments=12&cavg=15",
  );
  assert.equal(cardScenario.status, 200);
  assert.match(cardScenario.html, /USD 18\.00/);
  assert.match(cardScenario.html, /NPR 1,900\.00/);
  for (const locale of ["en", "ne"]) {
    const resolve = await render("/" + locale + "/money/resolve");
    assert.equal(resolve.status, 200);
    assert.match(resolve.html, /gunaso\.nrb\.org\.np/);
  }
  const fdDefault = await render(
    "/en/money/fixed-deposits?term=12&payout=maturity",
  );
  assert.equal(fdDefault.status, 200);
  assert.match(
    fdDefault.html,
    /We haven’t verified an option for this choice yet/,
  );
  assert.doesNotMatch(fdDefault.html, /Alder Example/);
  const { banks } = await import("../src/data/banks.ts");
  for (const bank of banks) {
    for (const locale of ["en", "ne"]) {
      const profile = await render("/" + locale + "/money/banks/" + bank.id);
      assert.equal(profile.status, 200, bank.id + " " + locale);
      assert.ok(
        profile.html.includes(bank.office[locale]),
        bank.id + " office " + locale,
      );
      assert.ok(
        profile.html.includes(bank.area[locale]),
        bank.id + " area " + locale,
      );
    }
  }
  const profile = await render("/ne/money/banks/green-development");
  assert.equal(profile.status, 200);
  assert.match(profile.html, /पोखरा, कास्की/);
  assert.match(profile.html, /greenbank.com.np/);
  assert.doesNotMatch(profile.html, /www.glbank.com/);
  const pair = await render("/en/money/compare?a=everest&b=nepal-sbi&term=24");
  assert.equal(pair.status, 200);
  assert.match(pair.html, /Reset your PIN at a branch/);
  assert.match(pair.html, /NPR 75.00/);
  assert.match(pair.html, /Unconfirmed/);
  for (const [filter, expected, excluded] of [
    ["both", "Issuance", "Renewal"],
    ["gaps", "Renewal", "Issuance"],
  ]) {
    const view = await render(
      "/en/money/compare?a=nmb&b=nic-asia&product=dollarCardFees&fees=" +
        filter,
    );
    assert.equal(view.status, 200);
    const table =
      view.html.match(
        /<table[^>]*class="mobile-fee-table[^"]*"[\s\S]*?<\/table>/,
      )?.[0] ?? "";
    assert.ok(table.includes(expected));
    assert.ok(!table.includes(excluded));
    assert.match(table, /Official bank sources/);
  }
  const noFees = await render(
    "/ne/money/compare?a=miteri&b=salapa&product=mobileBankingFees&fees=both",
  );
  assert.match(noFees.html, /दुवै बैंकका प्रकाशित रकम उपलब्ध छैनन्/);
  const focused = await render(
    "/en/money/compare?a=kumari&b=mahalaxmi&product=fixed&term=24",
  );
  assert.equal(focused.status, 200);
  const focusedTable =
    focused.html.match(
      /<table[^>]*class="mobile-fee-table[^"]*"[\s\S]*?<\/table>/,
    )?.[0] ?? "";
  assert.match(focusedTable, /kumaribank.com\/en\/interest-rate-deposits/);
  assert.match(focusedTable, /mahalaxmibank.com\/notice/);
  assert.doesNotMatch(focusedTable, /PIN reset/);
  const coverage = await render("/en/money/coverage");
  assert.equal(coverage.status, 200);
  assert.match(
    coverage.html,
    /compare\?a=everest&amp;product=mobileBankingFees/,
  );
  assert.match(coverage.html, /Salapa Bikash Bank/);
  const agents = await render("/en/money/agents");
  assert.equal(agents.status, 200);
  assert.match(agents.html, /money_get_bank/);
  const agentsNe = await render("/ne/money/agents");
  assert.equal(agentsNe.status, 200);
  assert.match(agentsNe.html, /एजेन्ट पहुँच/);
  const en = await render("/en/money");
  const ne = await render("/ne/money");
  assert.equal(en.status, 200);
  assert.match(en.html, /<html lang="en"/);
  assert.match(en.html, /What do you need to do with your money\?/);
  assert.equal(ne.status, 200);
  assert.match(ne.html, /<html lang="ne"/);
  assert.match(ne.html, /तपाईं आफ्नो पैसाले के गर्न चाहनुहुन्छ\?/);
  const comparison = await render(
    "/ne/money/fixed-deposits?term=12&payout=maturity",
  );
  assert.equal(comparison.status, 200);
  assert.match(comparison.html, /मुद्दती निक्षेप/);
  assert.doesNotMatch(
    comparison.html,
    /Fictional data|काल्पनिक तथ्याङ्क|Alder Example/,
  );
  assert.match(
    en.html,
    /<title>Bank rates and fees in Nepal \| The No Series<\/title>/,
  );
  assert.match(
    comparison.html,
    /<title>नेपालका मुद्दती निक्षेपको तुलना \| The No Series<\/title>/,
  );
  assert.match(comparison.html, /name="robots" content="noindex, follow"/);
  const fdFooterCheck = await render("/en/money/fixed-deposits");
  assert.match(
    fdFooterCheck.html,
    /<footer[\s\S]*?independent of the banks it compares[\s\S]*?<\/footer>/,
  );
  const fixtureEvidence = await render(
    "/en/money/fixed-deposits/sources/alder-rate",
  );
  // Next streams not-found responses from async routes. Verify that no fixture record is rendered in either case.
  assert.doesNotMatch(fixtureEvidence.html, /Alder Example|6\.00% per year/);
  const lab = await render("/en/money/review-lab");
  assert.doesNotMatch(
    lab.html,
    /Fictional rate notice|Simulate first review|6\.35%/,
  );
  const citizensUsage = await render(
    "/en/money/mobile-banking?view=everyday&bank=citizens&atm=12&india=1&mobile=yes&debit=yes",
  );
  assert.equal(citizensUsage.status, 200);
  assert.match(citizensUsage.html, /Citizens Bank International/);
  assert.match(citizensUsage.html, /1\.6015/);
  const resolvePage = await render("/en/money/resolve");
  assert.equal(resolvePage.status, 200);
  assert.match(resolvePage.html, /id="grievance-directory"/);
  assert.match(resolvePage.html, /id="loan-catches"/);
  assert.match(resolvePage.html, /id="debt-checks"/);
  assert.match(resolvePage.html, /id="loan-upfront-heading"/);
  const saptakoshiUsage = await render(
    "/en/money/mobile-banking?view=everyday&bank=saptakoshi&atm=12&india=1&mobile=yes&debit=yes",
  );
  assert.equal(saptakoshiUsage.status, 200);
  assert.match(saptakoshiUsage.html, /Saptakoshi Development Bank/);
  const citizensBank = await render("/en/money/banks/citizens");
  assert.equal(citizensBank.status, 200);
  assert.match(citizensBank.html, /ctznbank\.com\/grievance-handling/);
  await server.close();
});

test("first-party compressed route JavaScript stays within the 180 KiB budget", async () => {
  const { pages } = JSON.parse(
    await readFile(".next/app-build-manifest.json", "utf8"),
  );
  for (const route of [
    "/[locale]/money/page",
    "/[locale]/money/[product]/page",
    "/[locale]/money/mobile-banking/page",
    "/[locale]/money/savings/page",
  ]) {
    assert(pages[route]?.length);
    const files = [
      ...new Set([...pages[route], ...pages["/[locale]/layout"]]),
    ].filter((file) => file.endsWith(".js"));
    const compressedBytes = (
      await Promise.all(
        files.map(
          async (file) =>
            gzipSync(await readFile(join(".next", file))).byteLength,
        ),
      )
    ).reduce((sum, bytes) => sum + bytes, 0);
    console.log(
      route + " " + (compressedBytes / 1024).toFixed(1) + " KiB gzip",
    );
    assert(compressedBytes <= 180 * 1024);
  }
});

test("result pages keep the schema library out of the browser bundle", async () => {
  // The engine validates scenarios with zod on the server. A result page that
  // imports a module which reaches it loads about 58 KiB more script for
  // nothing the reader can use.
  const { pages } = JSON.parse(
    await readFile(".next/app-build-manifest.json", "utf8"),
  );
  // zod's issue codes survive minification.
  const schemaLibrary = /invalid_type|invalid_enum_value|too_small/;
  for (const route of [
    "/[locale]/money/page",
    "/[locale]/money/[product]/page",
    "/[locale]/money/mobile-banking/page",
    "/[locale]/money/savings/page",
    "/[locale]/money/banks/[id]/page",
  ]) {
    for (const file of [
      ...new Set([
        ...(pages[route] ?? []),
        ...(pages["/[locale]/layout"] ?? []),
      ]),
    ].filter((file) => file.endsWith(".js"))) {
      const script = await readFile(join(".next", file), "utf8");
      assert(
        !schemaLibrary.test(script),
        route + " loads the schema library through " + file,
      );
    }
  }
});
