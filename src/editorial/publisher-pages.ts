import { chromium, type Browser } from "@playwright/test";
import type { BankEntry } from "../data/banks.ts";
import { destination } from "./watch.ts";

type PublisherPlan = { pages: string[]; hosts?: string[]; tabs?: string[] };
export const plans: Partial<Record<BankEntry["id"], PublisherPlan>> = {
  nimb: {
    pages: [
      "https://www.nimb.com.np/personal-banking/interest-rate",
      "https://www.nimb.com.np/personal-banking/standard-tariff-of-charges",
    ],
    tabs: ["Deposit Rates", "Fixed Deposit Rates"],
  },
  jyoti: {
    pages: [
      "https://jbbl.com.np/interest-rate",
      "https://jbbl.com.np/standard-tariff-charges",
    ],
    hosts: [
      "jbbl-public-api.jbbl.com.np",
      "jbbl-assests.jbbl.com.np",
      "web-cms.jbbl.com.np",
    ],
    tabs: ["Deposit", "Deposits", "Deposit Rates"],
  },
  "green-development": {
    pages: [
      "https://greenbank.com.np/disclosure/interest-rate",
      "https://greenbank.com.np/disclosure/rates",
      "https://greenbank.com.np/",
    ],
    hosts: ["api.greenbank.com.np"],
  },
  machhapuchchhre: {
    pages: [
      "https://www.machbank.com/deposit-interest-rate/",
      "https://www.machbank.com/commission-and-charges/",
      "https://www.machbank.com/",
    ],
    hosts: ["public-api.machbank.com", "assets.machbank.com"],
  },
  nmb: {
    pages: [
      "https://www.nmb.com.np/np/interest-rate",
      "https://www.nmb.com.np/np/download/interest-rate-notices",
      "https://nmb.com.np/interest-rate",
      "https://nmb.com.np/np/download/standard-tariff-charges",
    ],
    hosts: ["media.nmb.com.np", "backend.nmb.com.np"],
  },
  siddhartha: {
    pages: [
      "https://siddharthabank.com/interest-rates",
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
      "https://www.siddharthabank.com/downloads",
    ],
  },
  garima: {
    pages: [
      "https://garimabank.com.np/interest-rates",
      "https://garimabank.com.np/downloads/service-and-others-charges",
      "https://garimabank.com.np/index.php/interest-rates",
    ],
    hosts: ["www.garimabank.com.np"],
  },
  "global-ime": {
    pages: ["https://www.globalimebank.com/interest-rates/"],
    hosts: [
      "globalimebank.com",
      "gibl-assets.gibl.com.np",
      "gibl-public-api.gibl.com.np",
    ],
  },
  "nic-asia": {
    pages: ["https://www.nicasiabank.com/interest-rates/"],
    hosts: ["nicasiabank.com", "cms.nicasiabank.com"],
  },
  kumari: {
    pages: ["https://www.kumaribank.com/en/interest-rate-deposits"],
    hosts: ["kumaribank.com"],
  },
  "kamana-sewa": {
    pages: ["https://kamanasewabank.com/interest-rate/"],
    hosts: ["backend.kamanasewabank.com"],
  },
  citizens: {
    pages: ["https://www.ctznbank.com/published-interest-rates/"],
    hosts: ["asset.ctznbank.com"],
  },
  karnali: {
    pages: ["https://kdblnepal.com/disclosures/interest-rate"],
  },
  "standard-chartered": {
    pages: [
      "https://av.sc.com/np/content/docs/np-interest-rate.pdf",
      "https://www.sc.com/np/deposits/",
    ],
    hosts: ["av.sc.com", "www.sc.com"],
  },
};

let browser: Promise<Browser> | undefined;
export async function closeBrowser() {
  if (browser) await (await browser.catch(() => undefined))?.close();
}

export async function renderPublisher(
  url: string,
  origins: ReadonlySet<string>,
  tabs: string[] = [],
) {
  browser ??= chromium.launch();
  const context = await (
    await browser
  ).newContext({ acceptDownloads: false, serviceWorkers: "block" });
  const timer = setTimeout(() => void context.close().catch(() => {}), 32000);
  try {
    let count = 0;
    await context.routeWebSocket("**/*", (socket) => socket.close());
    await context.route("**/*", async (route) => {
      const request = route.request();
      const link = new URL(request.url());
      if (
        ++count > 170 ||
        !origins.has(link.origin) ||
        link.protocol !== "https:" ||
        request.method() !== "GET" ||
        !["document", "script", "stylesheet", "xhr", "fetch"].includes(
          request.resourceType(),
        ) ||
        (request.isNavigationRequest() &&
          (!destination(link.href, url, origins) ||
            request.frame().parentFrame()))
      )
        return route.abort();
      // Resolve redirects through the route again, including script and API requests.
      try {
        const response = await route.fetch({ maxRedirects: 0, timeout: 15000 });
        if (response.status() >= 300 && response.status() < 400) {
          const location = response.headers().location;
          if (!location || !destination(location, link.href, origins))
            return route.abort();
        }
        await route.fulfill({ response });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    const page = await context.newPage();
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });
    if (!response?.ok() || !destination(page.url(), url, origins))
      throw Error("navigation");
    await page
      .waitForFunction(
        () =>
          document.querySelector(
            "tbody tr,main a[href*='.pdf'],iframe[src*='.pdf']",
          ) || /\d\s*%/.test(document.body.innerText),
        undefined,
        { timeout: 5000 },
      )
      .catch(() => {});
    const content = () =>
      page.evaluate(() => {
        const copy = document.body.cloneNode(true) as HTMLElement;
        for (const image of copy.querySelectorAll("img")) {
          const src = image.getAttribute("src");
          if (!src) continue;
          const wrapped = new URL(src, document.baseURI);
          const original = wrapped.searchParams.get("url");
          if (
            wrapped.origin === location.origin &&
            wrapped.pathname === "/_next/image" &&
            original
          )
            image.setAttribute("src", original);
        }
        copy
          .querySelectorAll("script,style,header,footer,nav,noscript,svg")
          .forEach((el) => el.remove());
        return copy.innerHTML.slice(0, 2000000);
      });
    if (url === "https://greenbank.com.np/disclosure/interest-rate") {
      const current = page
        .locator("h3")
        .filter({ hasText: /^Effective from/i })
        .first();
      if (await current.isVisible()) {
        await current.click({ timeout: 2500 });
        await page
          .waitForSelector(
            'img[src*="intrest_rate"],img[src*="Interest_Rate"]',
            { state: "attached", timeout: 2500 },
          )
          .catch(() => {});
      }
    }
    const html = [await content()];
    for (const label of tabs) {
      const tab = page
        .locator("button,[role=tab]")
        .filter({ hasText: new RegExp("^\\s*" + label + "\\s*$", "i") })
        .first();
      if (!(await tab.isVisible())) continue;
      await tab.click({ timeout: 2000 });
      await page.waitForTimeout(700);
      html.push(await content());
    }
    const navigation = await page.evaluate(() =>
      Array.from(document.links)
        .slice(0, 600)
        .map((el) => el.outerHTML.slice(0, 1500))
        .join(""),
    );
    return { url: page.url(), html: html.join("\n"), navigation };
  } finally {
    clearTimeout(timer);
    await context.close().catch(() => {});
  }
}
