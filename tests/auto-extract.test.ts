import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyzeDocumentLines,
  extractEffectiveLabel,
  extractFd12Candidate,
  extractFromHtmlTables,
  extractMobileAnnualFeeCandidate,
  extractSavingsCandidate,
  findLatestRateMediaUrl,
  parseHtmlTables,
  stripHtmlToLines,
} from "../src/editorial/auto-extract.ts";

test("stripHtmlToLines removes scripts and converts Nepali digits", () => {
  const lines = stripHtmlToLines(
    "<script>var x=99;</script><table><tr><td>Normal Saving</td><td>३.५०%</td></tr></table>",
  );
  assert.ok(lines.some((l) => l.includes("3.50%")));
  assert.ok(!lines.some((l) => l.includes("var x")));
});

test("auto extractor parses unambiguous 12m FD, savings, and free mobile fee", () => {
  const lines = [
    "Interest Rates Effective from 1 Mangsir 2083",
    "Normal Saving Account | 2.75%",
    "Fixed Deposit - Individual",
    "1 Year | 4.25%",
    "Mobile Banking Annual Renewal | Free",
  ];
  assert.equal(extractEffectiveLabel(lines), "1 Mangsir 2083");
  assert.equal(extractFd12Candidate(lines).metric?.value, "4.25");
  assert.equal(extractSavingsCandidate(lines).metric?.value, "2.75");
  assert.equal(extractMobileAnnualFeeCandidate(lines)?.value, "0");
});

test("auto extractor flags conflicts and rejects implausible jumps", () => {
  const conflicted = extractFd12Candidate([
    "Fixed Deposit Individual",
    "1 Year | 4.25%",
    "1 Year | 5.75%",
  ]);
  assert.equal(conflicted.metric, null);
  assert.deepEqual(conflicted.conflictValues, ["4.25", "5.75"]);

  const jumped = analyzeDocumentLines({
    bankId: "test-bank",
    sourceUrl: "https://example.com/rates",
    checkedOn: "2026-12-29",
    bytes: Buffer.from("test"),
    reader: "html",
    lines: ["Fixed Deposit Individual", "1 Year | 12.50%"],
    previous: {
      bankId: "test-bank",
      sourceUrl: "https://example.com/rates",
      checkedOn: "2026-12-28",
      status: "auto-observed",
      reader: "html",
      fd12: {
        value: "4.25",
        unit: "%",
        locator: "row",
        excerpt: "1 Year | 4.25%",
      },
    },
  });
  assert.equal(jumped.status, "conflicted");
  assert.equal(jumped.fd12, undefined);
});

test("auto extractor rejects real-world false positives and reads bare decimal cells", () => {
  // Reject "3 Months to Below 1 Year" (NMB catch)
  assert.equal(
    extractFd12Candidate([
      "Fixed Deposit Individual",
      "| 3 Months to Below 1 Year | | 2.75% |",
    ]).metric,
    null,
  );

  // Reject marketing prose (Sahara catch)
  assert.equal(
    extractSavingsCandidate([
      "Earn competitive interest on your regular savings with flexible deposit amounts, easy withdrawals, and free passbook. Rates up to 9% p.a.",
    ]).metric,
    null,
  );

  // Reject coupon/formula lines (Nepal Bank catch)
  assert.equal(
    extractFd12Candidate([
      "Fixed Deposit Individual",
      "| Coupon Rate + 1.00 or 1 year Fixed Deposit rate, whichever is higher | 5.00% |",
    ]).metric,
    null,
  );

  // Accept bare decimal rates inside pipe-delimited table rows (Nabil / Garima / Mach catch)
  assert.equal(
    extractSavingsCandidate([
      "| 11 | | General Savings Account | | 500 | | 2.75 |",
    ]).metric?.value,
    "2.75",
  );
  assert.equal(
    extractSavingsCandidate(["| Normal Saving | | 2.75 |"]).metric?.value,
    "2.75",
  );

  // Strip leading colon from effective dates (Nabil catch)
  assert.equal(
    extractEffectiveLabel(["Effective From : 1st Poush 2083"]),
    "1st Poush 2083",
  );

  // Ignore old archive/banner dates (Garima 2021 catch)
  assert.equal(
    extractEffectiveLabel([
      "Published 11th Feb, 2021",
      "Effective from Poush 01, 2083",
    ]),
    "Poush 01, 2083",
  );
  assert.equal(extractEffectiveLabel(["11th Feb, 2021"]), undefined);
});

test("column-aware HTML table parser picks Individual column over Remittance and Institutional", () => {
  const html = `
    <h2>Fixed Deposit Rates</h2>
    <table>
      <tr><th>Particulars</th><th>Individual</th><th>Individual (Remit)</th><th>Institutional</th></tr>
      <tr><td>12 Months to Below 24 Months</td><td>3.50%</td><td>4.50%</td><td>2.80%</td></tr>
    </table>
    <table>
      <tr><td>Normal Saving</td><td>2.75%</td></tr>
    </table>
  `;
  const parsed = extractFromHtmlTables(parseHtmlTables(html), "Poush 01, 2083");
  assert.equal(parsed.fd12.metric?.value, "3.50");
  assert.equal(parsed.savings.metric?.value, "2.75");

  // Ignore calendars, thumbnails, and old 2079 PDFs when picking latest media
  assert.equal(
    findLatestRateMediaUrl(
      `<a href="/EBL-E-Calendar-2083.pdf">cal</a>
       <a href="/interest-rate-poush-2079.pdf">old</a>
       <img src="/uploads/2026/12/Interest-Rate-2083-Poush-683x1024.jpg">
       <img src="/uploads/2026/12/Interest-Rate-2083-Poush.jpg">`,
      "https://example.com.np/",
    ),
    "https://example.com.np/uploads/2026/12/Interest-Rate-2083-Poush.jpg",
  );
});

test("HTML FD candidates require an individual or personal scope", () => {
  const html = `
    <h2>Fixed Deposit Rates</h2>
    <table>
      <tr><th>Tenure</th><th>Institutional</th></tr>
      <tr><td>6 months upto 2 years</td><td>2.90%</td></tr>
    </table>
    <table>
      <tr><th>Tenure</th><th>Individual</th></tr>
      <tr><td>6 months upto 3 years</td><td>3.10%</td></tr>
    </table>
  `;
  const parsed = extractFromHtmlTables(parseHtmlTables(html));
  assert.equal(parsed.fd12.metric?.value, "3.10");
  assert.equal(parsed.fd12.metric?.excerpt, "6 months upto 3 years | 3.10%");

  const institutionalOnly = `
    <h2>Fixed Deposit Rates</h2>
    <table>
      <tr><th>Tenure</th><th>Institutional</th></tr>
      <tr><td>6 months upto 2 years</td><td>2.90%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(institutionalOnly)).fd12.metric,
    null,
  );

  const personalThenInstitutional = `
    <h2>Interest Rates</h2>
    <table>
      <tr><td>FIXED DEPOSITS LCY</td></tr>
      <tr><th>Tenure</th><th>Individual/NRN</th><th>Remittance</th></tr>
      <tr><td>6 months to below 3 years</td><td>3.10%</td><td>4.10%</td></tr>
      <tr><td>FIXED DEPOSITS LCY</td></tr>
      <tr><th>Tenure</th><th>Institutional</th></tr>
      <tr><td>6 months upto 2 years</td><td>2.90%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(personalThenInstitutional)).fd12
      .metric?.value,
    "3.10",
  );
  const reviewed = analyzeDocumentLines({
    bankId: "fixture-bank",
    sourceUrl: "https://example.com/rates",
    checkedOn: "2026-12-31",
    bytes: Buffer.from(personalThenInstitutional),
    lines: stripHtmlToLines(personalThenInstitutional),
    rawHtml: personalThenInstitutional,
    reader: "html",
  });
  assert.equal(reviewed.status, "auto-observed");
  assert.equal(reviewed.fd12?.value, "3.10");

  const institutionOnly = analyzeDocumentLines({
    bankId: "fixture-bank",
    sourceUrl: "https://example.com/rates",
    checkedOn: "2026-12-31",
    bytes: Buffer.from(institutionalOnly),
    lines: stripHtmlToLines(institutionalOnly),
    rawHtml: institutionalOnly,
    reader: "html",
  });
  assert.equal(institutionOnly.status, "missing");
  assert.equal(institutionOnly.fd12, undefined);
});

test("HTML FD extraction excludes remittance sections and sub-year bands", () => {
  const nabilStyle = `
    <h2>Fixed Deposit - NPR</h2>
    <table>
      <tr><td>Individual-Normal</td></tr>
      <tr><td>3 months to 5 years</td><td>2.80%</td></tr>
      <tr><td>Individual-Remittance</td></tr>
      <tr><td>3 months to 5 years</td><td>3.80%</td></tr>
      <tr><td>Institutional</td></tr>
      <tr><td>6 months and above</td><td>2.75%</td></tr>
    </table>
  `;
  const nabilParsed = extractFromHtmlTables(parseHtmlTables(nabilStyle));
  assert.equal(nabilParsed.fd12.metric?.value, "2.80");
  assert.equal(nabilParsed.fd12.conflictValues, undefined);

  const sbiStyle = `
    <h2>Fixed Deposit Interest Rates</h2>
    <table>
      <tr><th>Duration</th><th>Individuals</th><th>Institutions</th></tr>
      <tr><td>≥ 6 months and &lt; 1 year</td><td>3.00%</td><td>2.75%</td></tr>
      <tr><td>≥ 1 year and &lt; 2 years</td><td>3.20%</td><td>2.75%</td></tr>
    </table>
  `;
  const sbiParsed = extractFromHtmlTables(parseHtmlTables(sbiStyle));
  assert.equal(sbiParsed.fd12.metric?.value, "3.20");
  assert.equal(sbiParsed.fd12.conflictValues, undefined);
});

test("excludes 'Above 1 Year' rows and handles preceding FCY notes (Sangrila / Nepal SBI / Reliance)", () => {
  const sangrilaHtml = `
    <h2>Fixed Deposit (Individual)</h2>
    <table>
      <tr><th>Saving Deposits</th><th>Interest Rate</th></tr>
      <tr><td>Above 6 Months to 1 Year</td><td>3.00%</td></tr>
      <tr><td>Above 1 Year to 3 Years</td><td>3.25%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(sangrilaHtml)).fd12.metric?.value,
    "3.00",
  );

  const sbiHtml = `
    <p>FCY Interest Rate USD 1.50% EUR 0.25%</p>
    <table>
      <tr><th>Duration</th><th>Individuals</th><th>Institutions</th></tr>
      <tr><td>≥ 6 months and &lt; 1 year</td><td>3.00%</td><td>2.75%</td></tr>
      <tr><td>≥ 1 year and &lt; 2 years</td><td>3.20%</td><td>2.75%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(sbiHtml)).fd12.metric?.value,
    "3.20",
  );
});

test("handles Personal column, 'upto' FD ranges, serial-number columns, and Nepali savings labels", () => {
  // Laxmi Sunrise: "Personal" column header (not "Individual")
  const laxmiHtml = `
    <table>
      <tr><th>Term Deposits</th><th>Institutions</th><th>Personal</th><th>Personal-Remittance</th></tr>
      <tr><td>1 year - Below 2 years</td><td>2.75%</td><td>3.00%</td><td>4.00%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(laxmiHtml)).fd12.metric?.value,
    "3.00",
  );

  // Everest: "3 months upto 3 years" must not be dropped by marketing filter
  const everestHtml = `
    <h2>Normal Fixed Deposit (NPR)</h2>
    <table>
      <tr><th>PARTICULAR</th><th>PERIOD</th><th>INTEREST RATE (P.A.)</th></tr>
      <tr><td>Individual</td><td>3 months upto 3 years</td><td>2.75%</td></tr>
      <tr><td>Institution</td><td>6 months upto 3 years</td><td>2.75%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(everestHtml)).fd12.metric?.value,
    "2.75",
  );

  // Multipurpose Finance: "1.1" serial number must not be treated as a rate cell
  const multiHtml = `
    <h2>Interest Rate Effective From: Mansir 01, 2083</h2>
    <table>
      <tr><th>S.No.</th><th>Product</th><th>Min. Balance</th><th>Rate Per Annum</th></tr>
      <tr><td>1.1</td><td>General Saving</td><td>200</td><td>3.00%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(multiHtml)).savings.metric?.value,
    "3.00",
  );

  // Mechi Co-op: Nepali "साधारण बचत" row
  const mechiHtml = `
    <h2>बचत ब्याजदर</h2>
    <table>
      <tr><th>क्रस</th><th>बचतको शीर्षक</th><th>ब्याजदर</th></tr>
      <tr><td>2.</td><td>साधारण बचत</td><td>2.75 %</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(mechiHtml)).savings.metric?.value,
    "2.75",
  );
});

test("handles two-column PDF layouts, Individual vs Institutional PDF sections, and Nepali OCR FD rows", () => {
  // Standard Chartered: two-column PDF line with loans/base rate on the right
  const scLines = [
    "SAVINGS DEPOSIT                  % P.A.     WORKING CAPITAL LOANS         % P.A.",
    "Normal Saving Account            2.75       Cash Credit                   Base Rate + 2.00 to 3.00",
    "FIXED DEPOSIT:                              TERM LOANS",
    "Individual        Normal    Remittance",
    "6 months to 5 years  2.75      3.75         Variable Rate- Small Business Loan   Base Rate + 1.50 to 3.00",
    "Non Individual",
    "1 year and above     2.75",
  ];
  assert.equal(extractSavingsCandidate(scLines).metric?.value, "2.75");
  assert.equal(extractFd12Candidate(scLines).metric?.value, "2.75");

  // Nepal Finance: (A) Individual vs (B) Institutional in PDF order
  const nfilLines = [
    "Normal Savings  100.00  2.80",
    "Fixed Deposits",
    "(A) Individual",
    "(1) 6 Months  3.75%",
    "(3) 1 Year  4.25%",
    "(B) Institutional",
    "(1) 1 Year  3.25%",
  ];
  assert.equal(extractSavingsCandidate(nfilLines).metric?.value, "2.80");
  assert.equal(extractFd12Candidate(nfilLines).metric?.value, "4.25");

  // Shree Finance / Sindhu Nepali OCR FD rows (with Devanagari digits)
  const shreeLines = [
    "मुद्दती निक्षेप",
    "अवधि   व्यक्तिगत   संस्थागत",
    "१ वर्षदेखि २ वर्षसम्म  ३.८०%  २.८०%",
  ];
  assert.equal(extractFd12Candidate(shreeLines).metric?.value, "3.80");

  // PDF/image missing note must NOT claim it is still "queued for OCR"
  const pdfMissing = analyzeDocumentLines({
    bankId: "test-pdf",
    sourceUrl: "https://example.com/rates.pdf",
    checkedOn: "2026-12-29",
    bytes: Buffer.from("pdf"),
    lines: ["Nothing matching here"],
    reader: "pdf",
  });
  assert.equal(pdfMissing.status, "missing");
  assert.ok(pdfMissing.note?.startsWith("PDF/image read cleanly"));

  // Sindhu OCR catch: two-column merged Nepali loan line ("कर्जा आधारदरपप्रीमयम 5% सम्म") must be rejected
  assert.equal(
    extractSavingsCandidate([
      "साधारण बचत खाता (व्यक्तिगत धितो कर्जा आधारदरपप्रीमयम 5% सम्म",
    ]).metric,
    null,
  );

  // NMC Co-op catch: bare monthly financial-statement filename ("mangsir.jpg") must not match as rate sheet
  assert.equal(
    findLatestRateMediaUrl(
      `<img src="/wp-content/uploads/2026/12/mangsir.jpg">`,
      "https://www.nmc.coop.np/",
    ),
    undefined,
  );

  // Narayani Development Bank: "Normal Saving Deposit" + "6 Months upto 12 Months" with Individual/Institutional columns
  const ndblLines = [
    "Effective Date: Poush 1st 2083 (December 16th 2026)",
    "5  Normal Saving Deposit  100  2.75%",
    "B. Fixed Deposit Accounts",
    "SN  Fixed Deposit  Individual  Institutional",
    "2  6 Months upto 12 Months  4.95%  4.95%",
  ];
  assert.equal(extractSavingsCandidate(ndblLines).metric?.value, "2.75");
  assert.equal(extractFd12Candidate(ndblLines).metric?.value, "4.95");

  // Narayani promo waiver: "Free subscription for first year" must NOT be reported as NPR 0 annual fee
  assert.equal(
    extractMobileAnnualFeeCandidate([
      "**Free subscription for first year (one year) on mobile banking service.",
    ]),
    null,
  );

  // Kamana Sewa URL-encoded %20 and Nepal Finance "intrest-rate" spelling
  assert.equal(
    findLatestRateMediaUrl(
      `<img src="https://backend.kamanasewabank.com/storage/photos/28/Interest%20rate%20for%20the%20month%20Poush083.jpg">`,
      "https://kamanasewabank.com/interest-rate/",
    ),
    "https://backend.kamanasewabank.com/storage/photos/28/Interest%20rate%20for%20the%20month%20Poush083.jpg",
  );
  assert.equal(
    findLatestRateMediaUrl(
      `<a href="https://nepalfinance.com.np/files/downloads/intrest-ratewebpdf-1797308429.pdf">dl</a>`,
      "https://nepalfinance.com.np/download/interest-rate",
    ),
    "https://nepalfinance.com.np/files/downloads/intrest-ratewebpdf-1797308429.pdf",
  );
});

test("reads retail rows from mixed deposit-and-lending titles and transposed FD tables (Prabhu)", () => {
  const html = `
    <table>
      <tr><td>Deposit and Lending Interest Rates with effect from December 16, 2026 (Poush 01, 2083)</td></tr>
      <tr><td>Product Rate</td><td>Saving Deposit</td><td>Interest Rate(% p.a)</td><td>Min. Balance</td></tr>
      <tr><td>Prabhu Foreign Unnati Savings (Remittance)</td><td>4.00%</td><td>-</td></tr>
      <tr><td>{{normal-saving}}-{{2.750;2.750;NRs. 1000;Quarterly}}-{{yes}}</td><td>Prabhu Normal Savings</td><td>2.75%</td><td>100.00</td></tr>
    </table>
    <table>
      <tr><td>LCY Fixed Deposit Rates</td><td>6 months to 1 years</td><td>Above 1 years to 3 years</td><td>Above 3 years to 10 years</td></tr>
      <tr><td>Institutional</td><td>2.75%</td><td>2.75%</td><td>2.75%</td></tr>
      <tr><td>Individual</td><td>2.75%</td><td>3.10%</td><td>3.75%</td></tr>
      <tr><td>Prabhu Unnati Muddati* (Remittance)</td><td>4.00%</td><td>4.00%</td><td>4.00%</td></tr>
    </table>
    <table>
      <tr><td>FCY Deposits</td></tr>
      <tr><td>Currencies</td><td>Saving Deposit</td><td>Fixed Deposit 3 months and above (Individual)</td></tr>
      <tr><td>US Dollar (USD)</td><td>2.70%</td><td>3.60%</td></tr>
    </table>
  `;
  const res = extractFromHtmlTables(parseHtmlTables(html), "Poush 01, 2083");
  assert.equal(res.savings.metric?.value, "2.75");
  assert.equal(res.fd12.metric?.value, "2.75");
  assert.equal(res.fd12.metric?.excerpt, "Individual | 2.75% | 3.10% | 3.75%");

  // Transposed table with a non-retail Institutional-only 12m column must not be read as retail.
  const institutionalOnly = `
    <table>
      <tr><td>Fixed Deposit Rates</td><td>6 months to 1 year</td><td>Above 1 year to 3 years</td></tr>
      <tr><td>Institutional</td><td>2.50%</td><td>2.60%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(institutionalOnly)).fd12.metric,
    null,
  );
});

test("reads plain named savings and in-person vs mobile-app FD columns (Kumari / Corporate Development)", () => {
  const html = `
    <table>
      <tr><td>Interest Rate Deposits Effective From: 01 Poush, 2083</td></tr>
      <tr><td>SAVINGS DEPOSIT (% Per annum)</td></tr>
      <tr><td>Minimum Balance (NPR)</td><td>% Per Annum</td></tr>
      <tr><td>Hereko Herai Remit Bachat Khata</td><td>25,000.00</td><td>4.01</td></tr>
      <tr><td>Kumari Saving Account</td><td>1,000.00</td><td>2.75</td></tr>
      <tr><td>Other Saving Account</td><td>-</td><td>2.75</td></tr>
      <tr><td>LCY Individual Fixed Deposit</td></tr>
      <tr><td>% per annum (In person)</td><td>% per Annum through Kumari Smart (Mobile App)</td></tr>
      <tr><td>3 months to below 2 years</td><td>2.75</td><td>2.80</td></tr>
      <tr><td>2 years and above</td><td>3.27</td><td>3.57</td></tr>
      <tr><td>LCY Institutional Fixed Deposit</td></tr>
      <tr><td>% per annum</td></tr>
      <tr><td>6 months and above</td><td>2.75</td></tr>
    </table>
  `;
  const res = extractFromHtmlTables(parseHtmlTables(html), "01 Poush, 2083");
  assert.equal(res.savings.metric?.value, "2.75");
  assert.equal(res.fd12.metric?.value, "2.75");
  assert.equal(
    res.fd12.metric?.locator,
    "Auto-extracted 12m individual NPR in-person FD rate",
  );

  const corporateHtml = `
    <table>
      <tr><td>Interest Rates Effective From 1st of Poush 2083</td></tr>
      <tr><td>Account Types</td><td>Minimum Balance</td><td>Interest Rate</td></tr>
      <tr><td>CORPORATE SAVING A/C</td><td>NPR 100</td><td>2.85%</td></tr>
      <tr><td>SUPER CORPORATE SAVING</td><td>NPR 1,00,000</td><td>3.75%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(corporateHtml), "1st of Poush 2083")
      .savings.metric?.value,
    "2.85",
  );

  // A brand name containing "Corporate" must not unlock institutional/specialty rates.
  const corporateOnly = `
    <table>
      <tr><td>Account Types</td><td>Minimum Balance</td><td>Interest Rate</td></tr>
      <tr><td>SUPER CORPORATE SAVING</td><td>NPR 1,00,000</td><td>3.75%</td></tr>
    </table>
  `;
  assert.equal(
    extractFromHtmlTables(parseHtmlTables(corporateOnly)).savings.metric,
    null,
  );
});

test("pairs vertical OCR savings labels with a lone trailing decimal rate", () => {
  const vertical = [
    "Normal Saving Deposit",
    "100",
    "2.75%",
    "Balbachat Saving Account",
    "100",
    "2.75%",
    "Fixed Deposit Accounts",
    "12 Months above",
    "5.15%",
  ];
  assert.equal(extractSavingsCandidate(vertical).metric?.value, "2.75");
  assert.equal(
    extractSavingsCandidate(vertical).metric?.excerpt,
    "Normal Saving Deposit | 2.75%",
  );

  // Multi-column OCR rows with several consecutive rates must stay unresolved.
  assert.equal(
    extractSavingsCandidate(["Normal Saving Deposit", "100", "2.75%", "3.00%"])
      .metric,
    null,
  );
});

test("upgrades same-host HTTP rate-sheet links to HTTPS for bounded fetching", () => {
  assert.equal(
    findLatestRateMediaUrl(
      `<a href="http://kdblnepal.com/image/data/Interest_Rate/Disclosure/POUSH083.pdf">Poush</a>`,
      "https://kdblnepal.com/disclosures/interest-rate",
    ),
    "https://kdblnepal.com/image/data/Interest_Rate/Disclosure/POUSH083.pdf",
  );
  assert.equal(
    findLatestRateMediaUrl(
      `<a href="http://other.example.com/interest-rate-2083.pdf">Poush</a>`,
      "https://kdblnepal.com/disclosures/interest-rate",
    ),
    "http://other.example.com/interest-rate-2083.pdf",
  );
});
