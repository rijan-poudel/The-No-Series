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

test("built English-only pages render through Next's server without a listening port", async () => {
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

  // Legacy locale & merged-route redirects
  for (const [from, pattern] of [
    ["/en/money", /^\/money$/],
    ["/en/money/compare", /^\/money\/compare$/],
    ["/ne/money/savings", /^\/money\/savings$/],
    ["/en/savings", /^\/money\/savings$/],
    ["/money/banks?q=NMB", /\/money\/coverage\?q=NMB/],
    ["/money/best-for", /\/money\/fixed-deposits\?term=12&payout=maturity/],
    [
      "/money/usage-cost?atm=12&mobile=yes&bank=nepal-sbi",
      /\/money\/mobile-banking\?view=everyday/,
    ],
    [
      "/money/banks/compare?a=everest&b=nepal-sbi",
      /\/money\/compare\?a=everest&b=nepal-sbi/,
    ],
  ]) {
    const res = await render(from);
    assert.ok(
      res.status === 307 || res.status === 308,
      `${from} status ${res.status}`,
    );
    assert.match(String(res.location ?? ""), pattern, from);
  }

  // Hub
  const hub = await render("/money");
  assert.equal(hub.status, 200);
  assert.match(hub.html, /<html lang="en"/);
  assert.match(hub.html, /No<\/span>[\s\S]*?Money/);
  assert.doesNotMatch(hub.html, /What do you need to do with your money\?/);
  assert.doesNotMatch(hub.html, /7\.10%|Alder Example|Fictional data/);

  // Park Money (zero traditional navbar and zero bottom site footer)
  const fdDefault = await render(
    "/money/fixed-deposits?term=12&payout=maturity",
  );
  assert.equal(fdDefault.status, 200);
  assert.match(fdDefault.html, /Park money/);
  assert.match(
    fdDefault.html,
    /We haven(?:'|&#x27;|’)t verified an option for this choice yet/,
  );
  assert.doesNotMatch(fdDefault.html, /Alder Example/);
  assert.doesNotMatch(fdDefault.html, /class="site-header/);
  assert.doesNotMatch(fdDefault.html, /<footer class="st-footer"/);

  // Dollar Cards
  const cardScenario = await render(
    "/money/dollar-cards?cform=virtual&cchannel=app&creloads=4&cpayments=12&cavg=15",
  );
  assert.equal(cardScenario.status, 200);
  assert.match(cardScenario.html, /Pay in dollars/);
  assert.match(cardScenario.html, /USD 18\.00/);
  assert.match(cardScenario.html, /NPR 1,900\.00/);

  // Mobile Banking
  const invalidCost = await render(
    "/money/mobile-banking?view=everyday&atm=-1",
  );
  assert.equal(invalidCost.status, 200);
  assert.match(invalidCost.html, /Enter a whole number/);

  const laxmiCost = await render(
    "/money/mobile-banking?view=everyday&atm=12&mobile=yes&debit=yes&ecom=yes&bank=laxmi-sunrise",
  );
  assert.equal(laxmiCost.status, 200);
  assert.match(laxmiCost.html, /830\.00/);

  // Compare 2 Banks
  const pair = await render("/money/compare?a=everest&b=nepal-sbi&term=24");
  assert.equal(pair.status, 200);
  assert.match(pair.html, /NPR 300/);
  assert.match(pair.html, /NPR 200/);
  assert.match(pair.html, /Reset your PIN at a branch/);
  assert.match(pair.html, /NPR 75\.00/);
  assert.match(pair.html, /No fee reading|No reading/);
  assert.doesNotMatch(pair.html, /Unconfirmed/);
  assert.doesNotMatch(pair.html, /NPR NaN/);

  const savingsPair = await render(
    "/money/compare?product=savingsAccounts&a=nepal&b=sangrila&balance=४९९",
  );
  assert.equal(savingsPair.status, 200);
  const savingsTable =
    savingsPair.html.match(
      /<table[^>]*class="st-table[^"]*"[\s\S]*?<\/table>/,
    )?.[0] ?? "";
  assert.match(savingsTable, /Below the listed minimum/);
  assert.match(savingsTable, /Meets the listed minimum/);
  assert.doesNotMatch(savingsTable, /PIN reset/);

  const separateSources = await render(
    "/money/compare?product=savingsAccounts&a=everest&b=nepal-sbi&balance=500",
  );
  assert.match(separateSources.html, /nsbl\.statebank\/deposit-schemes/);
  assert.ok(
    separateSources.html
      .replaceAll("\\u0026", "&")
      .includes(
        "a=everest&b=nepal-sbi&product=savingsAccounts&term=12&balance=500#results",
      ),
  );

  for (const [filter, expected, excluded] of [
    ["both", "Issuance", "Renewal"],
    ["gaps", "Renewal", "Issuance"],
  ]) {
    const view = await render(
      "/money/compare?a=nmb&b=nic-asia&product=dollarCardFees&fees=" + filter,
    );
    assert.equal(view.status, 200);
    const table =
      view.html.match(
        /<table[^>]*class="st-table[^"]*"[\s\S]*?<\/table>/,
      )?.[0] ?? "";
    assert.ok(table.includes(expected), `${filter} expected ${expected}`);
    assert.ok(!table.includes(excluded), `${filter} excluded ${excluded}`);
    assert.match(table, /Official bank sources/);
  }

  // Savings, Branches, Coverage, Resolve, Agents
  const branches = await render("/money/branches?bank=nepal&q=pokhara");
  assert.equal(branches.status, 200);
  assert.match(branches.html, /Pokhara City Office/);

  const fit = await render("/money/savings?bank=sangrila&balance=0");
  assert.match(fit.html, /Meets the listed minimum/);
  const short = await render("/money/savings?bank=nepal&balance=499");
  assert.match(short.html, /Below the listed minimum/);
  const unknown = await render("/money/savings?bank=adbl&balance=500");
  assert.match(unknown.html, /Minimum not read/);
  const emptySavings = await render("/money/savings?bank=karnali");
  assert.match(emptySavings.html, /No savings entry in this reading/);

  const coverage = await render("/money/coverage");
  assert.equal(coverage.status, 200);
  assert.match(coverage.html, /Salapa Bikash Bank/);

  const resolvePage = await render("/money/resolve");
  assert.equal(resolvePage.status, 200);
  assert.match(resolvePage.html, /gunaso\.nrb\.org\.np/);
  assert.match(resolvePage.html, /id="grievance-directory"/);

  const agents = await render("/money/agents");
  assert.equal(agents.status, 200);
  assert.match(agents.html, /money_get_bank/);

  // Every bank profile renders with real head office & area
  const { banks } = await import("../src/data/banks.ts");
  for (const bank of banks) {
    const profile = await render("/money/banks/" + bank.id);
    assert.equal(profile.status, 200, bank.id);
    assert.ok(profile.html.includes(bank.office), bank.id + " office");
    assert.ok(profile.html.includes(bank.area), bank.id + " area");
  }

  // Fixture sources & review lab stay empty in public build
  const fixtureEvidence = await render(
    "/money/fixed-deposits/sources/alder-rate",
  );
  assert.doesNotMatch(fixtureEvidence.html, /Alder Example|6\.00% per year/);
  const lab = await render("/money/review-lab");
  assert.doesNotMatch(
    lab.html,
    /Fictional rate notice|Simulate first review|6\.35%/,
  );

  await server.close();
});

test("first-party compressed route JavaScript stays within the 180 KiB budget", async () => {
  const { pages } = JSON.parse(
    await readFile(".next/app-build-manifest.json", "utf8"),
  );
  for (const route of [
    "/money/page",
    "/money/[product]/page",
    "/money/mobile-banking/page",
    "/money/compare/page",
    "/money/savings/page",
  ]) {
    assert(pages[route]?.length, `Missing route in manifest: ${route}`);
    const files = [...new Set([...pages[route], ...pages["/layout"]])].filter(
      (file) => file.endsWith(".js"),
    );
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
    assert(compressedBytes <= 180 * 1024, `${route} exceeded 180 KiB gzip`);
  }
});

test("result pages keep the schema library out of the browser bundle", async () => {
  const { pages } = JSON.parse(
    await readFile(".next/app-build-manifest.json", "utf8"),
  );
  for (const route of [
    "/money/page",
    "/money/[product]/page",
    "/money/mobile-banking/page",
    "/money/compare/page",
  ]) {
    const files = [...new Set([...pages[route], ...pages["/layout"]])].filter(
      (file) => file.endsWith(".js"),
    );
    for (const file of files) {
      const content = await readFile(join(".next", file), "utf8");
      assert.doesNotMatch(
        content,
        /ZodError|ZodObject/,
        `Schema library leaked into ${file}`,
      );
    }
  }
});
