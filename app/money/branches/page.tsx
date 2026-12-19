import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import type { CostBreakdown } from "../../../src/data/market";
import { moneyPath, t, numberText } from "../../../src/ui/copy";
import { Editorial } from "../../../src/ui/editorial";
import { pageMetadata } from "../../../src/ui/page-metadata";
import type { McpListBanksOutput } from "../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type BranchSearchOutput = {
  sources: {
    ips: string;
    nrbDirectory: string;
  };
  total: number;
  pages: number;
  current: number;
  rows: {
    bankId: string;
    bankName: string;
    bankCode: string;
    branchCode: string;
    branchName: string;
  }[];
};

type GetBankOutput = { breakdown: CostBreakdown };

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/branches",
    title: "branchFinder",
    description: "branchScope",
  });
}

export default async function Branches({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const fields = await searchParams;
  const listed = await callMcpTool<McpListBanksOutput>("money_list_banks", {
    limit: 100,
  });
  const bank = listed.banks.find((entry) => entry.id === fields.bank);
  if (fields.bank && !bank) notFound();

  const query =
    typeof fields.q === "string" ? fields.q.trim().slice(0, 100) : "";
  const pageNum = Number(fields.page);
  const [result, bankDetail] = await Promise.all([
    callMcpTool<BranchSearchOutput>("money_search_branches", {
      ...(bank ? { bank: bank.id } : {}),
      ...(query ? { query } : {}),
      ...(Number.isSafeInteger(pageNum) && pageNum >= 1
        ? { page: pageNum }
        : {}),
    }),
    bank
      ? callMcpTool<GetBankOutput>("money_get_bank", {
        bank: bank.id,
        })
      : Promise.resolve(null),
  ]);

  const home = "/money";
  const path = home + "/branches";
  const paramsForPage = new URLSearchParams();
  if (bank) paramsForPage.set("bank", bank.id);
  if (query) paramsForPage.set("q", query);
  function pageLink(page: number) {
    const q = new URLSearchParams(paramsForPage);
    q.set("page", String(page));
    return path + "?" + q + "#branch-results";
  }

  const ipsSource = result.sources.ips;
  const nrbBranchDirectory = result.sources.nrbDirectory;
  // Rows arrive grouped by bank, so a run of rows for one bank names it once
  const rowSpans = result.rows.map((row, idx) => {
    if (idx > 0 && result.rows[idx - 1].bankId === row.bankId) return 0;
    let length = 1;
    while (
      idx + length < result.rows.length &&
      result.rows[idx + length].bankId === row.bankId
    ) {
      length += 1;
    }
    return length;
  });
  const branchUrl = bankDetail?.breakdown.bank
    ? (bankDetail.breakdown.officialSources.find(
        (s) =>
          s.kind === "branches" &&
          s.url !== ipsSource &&
          s.url !== nrbBranchDirectory,
      )?.url ?? null)
    : null;

  return (
    <Editorial
      title={t("branchFinder")}
      back={bank ? home + "/banks/" + bank.id : home + "/coverage"}
      actions={
        <nav className="mode-tabs" aria-label={t("branchesAndHelp")}>
          <Link
            href={home + "/branches"}
            className="mode-tab"
            aria-current="page"
          >
            {t("helpTabBranches")}
          </Link>
          <Link href={home + "/resolve"} className="mode-tab">
            {t("helpTabProblems")}
          </Link>
        </nav>
      }
    >
      <p className="page-lede">
        {t("branchScope")}{" "}
        <a href={ipsSource}>{t("branchEdition")}</a>
      </p>
      <form action={path + "#branch-results"} className="pair-form branch-form">
        <label>
          {t("mobileFeeBank")}
          <select name="bank" defaultValue={bank?.id ?? ""}>
            <option value="">{t("anyBank")}</option>
            {listed.banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("branchSearch")}
          <input type="search" name="q" maxLength={100} defaultValue={query} />
        </label>
        <button>{t("findBranches")}</button>
      </form>
      <section className="panel-card" id="branch-results" tabIndex={-1}>
        <div className="panel-header-row">
          <h2>
            {t("branchResults")} · {numberText(result.total)}
          </h2>
          {bank && (
            <a href={branchUrl ?? nrbBranchDirectory}>
              {t(branchUrl ? "bankBranches" : "nrbBranches")}
            </a>
          )}
        </div>
        {result.total ? (
          <>
            <div className="table-scroll">
              <table className="mobile-fee-table">
                <caption>{t("ipsBranches")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("mobileFeeBank")}</th>
                    <th scope="col">{t("branchName")}</th>
                    <th scope="col">{t("branchCode")}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, idx) => (
                    <tr key={row.bankCode + "/" + row.branchCode}>
                      {rowSpans[idx] > 0 && (
                        <td rowSpan={rowSpans[idx]}>
                          <a href={home + "/banks/" + row.bankId}>
                            {row.bankName}
                          </a>
                          <small>
                            {t("ipsBankCode")} {row.bankCode}
                          </small>
                        </td>
                      )}
                      <th scope="row">{row.branchName}</th>
                      <td>{row.branchCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.pages > 1 && (
              <nav
                className="profile-actions"
                aria-label={t("resultPages")}
                style={{ marginBottom: 0, marginTop: 16 }}
              >
                {result.current > 1 && (
                  <a href={pageLink(result.current - 1)}>
                    {t("previousPage")}
                  </a>
                )}
                <span>
                  {numberText(result.current)} /{" "}
                  {numberText(result.pages)}
                </span>
                {result.current < result.pages && (
                  <a href={pageLink(result.current + 1)}>
                    {t("nextPage")}
                  </a>
                )}
              </nav>
            )}
          </>
        ) : (
          <p>
            {t("noBranchRows")}{" "}
            {!bank && (
              <a href={nrbBranchDirectory}>{t("nrbBranches")}</a>
            )}
          </p>
        )}
      </section>
    </Editorial>
  );
}
