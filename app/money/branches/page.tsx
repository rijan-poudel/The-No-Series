import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import type { CostBreakdown } from "../../../src/data/market";
import { t, numberText } from "../../../src/ui/copy";
import { BranchesDirectory } from "../../../src/ui/branches-directory";
import { pageMetadata } from "../../../src/ui/page-metadata";
import {
  EditorialHeader,
  StitchButton,
  StitchCard,
  StitchDisclosure,
  StitchEmptyState,
  StitchLinkAction,
  StitchPage,
  StitchTableWrap,
} from "../../../src/ui/stitch-primitives";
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
  const hasIpsQuery = Boolean(bank || query || fields.page);

  return (
    <StitchPage backHref={bank ? `${home}/banks/${bank.id}` : home}>
      <EditorialHeader
        title="Branches & locations"
        meta={`Pick a city to match nearby options · ${numberText(listed.banks.length)} banks, finance & co-ops`}
        right={
          <StitchLinkAction
            href={`${home}/resolve`}
            variant="primary"
            size="sm"
          >
            Escalate via NRB Gunaso
          </StitchLinkAction>
        }
      />

      {!bank && (
        <BranchesDirectory
          rows={listed.banks.map((b) => ({
            id: b.id,
            name: b.name,
            kind: b.kind,
            office: b.office,
            area: b.area,
            branches: b.coverage.branches,
            mobileApp: b.mobileApp,
            serviceCenterNote: b.serviceCenterNote,
          }))}
        />
      )}

      <StitchDisclosure
        id="branch-results"
        title="Search connectIPS branch codes"
        count={`${numberText(result.total)} branches`}
        defaultOpen={hasIpsQuery}
      >
        <form
          action={path + "#branch-results"}
          className="st-form-grid st-form-grid-3"
          style={{ marginTop: 12, marginBottom: 16 }}
        >
          <label className="st-field">
            <span>{t("mobileFeeBank")}</span>
            <select name="bank" defaultValue={bank?.id ?? ""}>
              <option value="">{t("anyBank")}</option>
              {listed.banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="st-field">
            <span>{t("branchSearch")}</span>
            <input
              type="search"
              name="q"
              maxLength={100}
              defaultValue={query}
              placeholder="e.g. Pokhara, New Road, Butwal..."
            />
          </label>
          <div className="st-field">
            <span className="visually-hidden">Source</span>
            <StitchLinkAction
              href={branchUrl ?? nrbBranchDirectory}
              variant="subtle"
              external
            >
              {t(branchUrl ? "bankBranches" : "nrbBranches")}
            </StitchLinkAction>
          </div>
          <StitchButton variant="primary">{t("findBranches")}</StitchButton>
        </form>

        <StitchCard flush>
          {result.total ? (
            <>
              <StitchTableWrap caption={t("ipsBranches")}>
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
                          <Link href={`${home}/banks/${row.bankId}`}>
                            {row.bankName}
                          </Link>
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
              </StitchTableWrap>
              {result.pages > 1 && (
                <nav className="st-pagination" aria-label={t("resultPages")}>
                  {result.current > 1 && (
                    <StitchLinkAction
                      href={pageLink(result.current - 1)}
                      variant="subtle"
                      size="sm"
                    >
                      {t("previousPage")}
                    </StitchLinkAction>
                  )}
                  <span className="st-card-meta">
                    {numberText(result.current)} / {numberText(result.pages)}
                  </span>
                  {result.current < result.pages && (
                    <StitchLinkAction
                      href={pageLink(result.current + 1)}
                      variant="subtle"
                      size="sm"
                    >
                      {t("nextPage")}
                    </StitchLinkAction>
                  )}
                </nav>
              )}
            </>
          ) : (
            <StitchEmptyState title={t("noBranchRows")} />
          )}
        </StitchCard>
        <p className="st-card-meta" style={{ marginTop: 12 }}>
          Source:{" "}
          <a href={ipsSource} className="st-link-blue">
            {t("branchEdition")}
          </a>
        </p>
      </StitchDisclosure>
    </StitchPage>
  );
}
