import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { callMcpTool } from "../../../../src/mcp/client";
import {
  coverageLabels,
  type CostBreakdown,
} from "../../../../src/data/market";
import { grievanceSourceForBank } from "../../../../src/data/bank-catches";
import { savingsChecked } from "../../../../src/data/savings";
import { readingCheckedOn } from "../../../../src/data/checked-on";
import { verificationFreshness } from "../../../../src/domain/freshness";
import { nepalDate } from "../../../../src/domain/model";
import { bankKindLabels, type BankEntry } from "../../../../src/data/banks";
import { locationsForBank } from "../../../../src/data/locations";
import { bankMonogram } from "../../../../src/ui/bank-avatar";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { verificationDate } from "../../../../src/ui/verification-date";
import { RecheckNote } from "../../../../src/ui/freshness";
import { amountText, local, numberText, t } from "../../../../src/ui/copy";
import { TariffDetails } from "../../../../src/ui/tariff-reading";
import {
  EditorialHeader,
  StitchCard,
  StitchDemoBanner,
  StitchDisclosure,
  StitchKeyCell,
  StitchKeyStrip,
  StitchKvList,
  StitchLinkAction,
  StitchMissing,
  StitchPage,
  StitchStatus,
  StitchTableWrap,
} from "../../../../src/ui/stitch-primitives";
import type {
  McpBankSummary,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type GetBankOutput = {
  bank: McpBankSummary;
  breakdown: CostBreakdown;
  registrySource: string;
  hasNoticeCheck: boolean;
};

const readBank = cache((id: string) =>
  callMcpTool<GetBankOutput>("money_get_bank", { bank: id }),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const data = await readBank(id);
    return pageMetadata({
      path: "/money/banks/" + data.bank.id,
      title: "bankFeesTitle",
      description: "searchHint",
      subject: data.bank.name,
    });
  } catch {
    notFound();
  }
}

export default async function BankPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const today = nepalDate(new Date());

  let data: GetBankOutput;
  let status: McpStatusOutput;
  try {
    [data, status] = await Promise.all([
      readBank(id),
      callMcpTool<McpStatusOutput>("money_get_status"),
    ]);
  } catch {
    notFound();
  }

  const { bank, breakdown, registrySource } = data;
  const home = "/money";
  const {
    savings,
    fixedDeposits,
    dollarCards,
    mobileBanking,
    otherTerms,
    everydayUsage,
    officialSources,
    gaps,
  } = breakdown;

  const grievanceSource = grievanceSourceForBank(bank.id as BankEntry["id"]);
  const observedFd = fixedDeposits.observations
    .filter((o) => o.status === "observed" && o.annualRate)
    .sort((a, b) => Number(b.annualRate) - Number(a.annualRate))[0];
  const monogram = bankMonogram(bank.id, bank.name);
  const estYear = breakdown.bank.operationDate
    ? new Date(breakdown.bank.operationDate).getUTCFullYear()
    : null;
  const kindLabel = bankKindLabels[bank.kind];
  const locationChips = locationsForBank(bank.id);
  const autoObs = breakdown.autoObservation;

  const formatState = (state: string) => {
    if (state === "not-captured") return "Not checked";
    if (state === "decoded") return "Verified";
    if (state === "observed") return "Observed";
    if (state === "unavailable") return "Source unavailable";
    if (state === "missing") return "No matching row";
    return state;
  };
  const formatFdChannel = (ch?: string) => {
    if (ch === "in-person") return "Branch / in-person";
    if (ch === "mobile-app") return "Mobile app";
    return "Individual FD";
  };
  const formatPinChannel = (ch?: string) => {
    if (ch === "self-service") return "Self-service";
    if (ch === "branch") return "Branch";
    return "Per reset";
  };

  const dollarFirstIssue = dollarCards.readings
    .flatMap((r) => r.charges)
    .find((c) => c.cardFee?.event === "issuance");

  const savingsFresh = verificationFreshness(
    savings.checked ?? savingsChecked,
    "rate",
    today,
  );
  const mobileFirst = mobileBanking.readings[0];
  const mobileSignup = mobileFirst?.charges.find(
    (c) => c.registrationBasis && c.unit === "NPR",
  );
  const mobilePin = mobileFirst?.charges.find(
    (c) => c.pinResetChannel && c.unit === "NPR",
  );

  return (
    <StitchPage
      backHref={home}
      demoBanner={
        status.release.kind === "demo" ? <StitchDemoBanner /> : undefined
      }
    >
      <EditorialHeader
        headingId="bank-title"
        title={bank.name}
        meta={`${monogram} · ${kindLabel}${estYear ? ` · Est. ${estYear}` : ""} · ${bank.office}${bank.coverage.branches > 0 ? ` · ${numberText(bank.coverage.branches)} branches` : breakdown.bank.serviceCenterNote ? ` · ${breakdown.bank.serviceCenterNote}` : ""}${breakdown.bank.mobileApp ? ` · App: ${breakdown.bank.mobileApp}` : ""}`}
        right={
          <>
            <StitchLinkAction
              href={`${home}/compare?a=${id}`}
              variant="primary"
              size="sm"
            >
              Compare
            </StitchLinkAction>
            <StitchLinkAction
              href={`${home}/resolve`}
              variant="surface"
              size="sm"
            >
              Report issue
            </StitchLinkAction>
          </>
        }
      />

      {/* 4-column Key Numbers strip (borderless white divided surface) */}
      <StitchKeyStrip columns={4}>
        <StitchKeyCell
          label="12m FD"
          value={
            observedFd?.annualRate ? (
              `${numberText(observedFd.annualRate, 2)}%`
            ) : (
              <StitchMissing label="No current fixed-deposit reading" />
            )
          }
          sub={observedFd ? "Observed notice" : "No current reading"}
          tone={observedFd?.annualRate ? "blue" : "default"}
          href="#fd-breakdown"
        />
        <StitchKeyCell
          label="General savings"
          value={
            savings.state === "decoded" && savings.annualPercent ? (
              `${numberText(savings.annualPercent, 2)}%`
            ) : (
              <StitchMissing label="No savings rate reading" />
            )
          }
          sub={
            savings.state === "decoded" && savings.account ? (
              savings.account
            ) : (
              <StitchMissing label="No savings account reading" />
            )
          }
          tone={
            savings.state === "decoded" && savings.annualPercent
              ? "mint"
              : "default"
          }
          href="#savings-breakdown"
        />
        <StitchKeyCell
          label="USD card issuance"
          value={
            dollarFirstIssue ? (
              dollarFirstIssue.unit === "percent" ? (
                `${numberText(dollarFirstIssue.value)}%`
              ) : Number(dollarFirstIssue.value) === 0 ? (
                "Free"
              ) : (
                amountText(dollarFirstIssue.value, dollarFirstIssue.unit)
              )
            ) : (
              <StitchMissing label="No dollar-card fee reading" />
            )
          }
          sub={
            dollarCards.readings.length > 0 ? (
              dollarCards.readings[0].product
            ) : (
              <StitchMissing label="No dollar-card tariff reading" />
            )
          }
          href="#card-breakdown"
        />
        <StitchKeyCell
          label="Mobile banking / yr"
          value={
            everydayUsage.mobileAnnualRenewalNpr !== null ? (
              Number(everydayUsage.mobileAnnualRenewalNpr) === 0 ? (
                "Free"
              ) : (
                amountText(String(everydayUsage.mobileAnnualRenewalNpr))
              )
            ) : (
              <StitchMissing label="No mobile banking fee reading" />
            )
          }
          sub={
            everydayUsage.mobileAnnualRenewalNpr !== null ? (
              "Published renewal"
            ) : (
              <StitchMissing label="No mobile renewal reading" />
            )
          }
          tone={
            everydayUsage.mobileAnnualRenewalNpr !== null &&
            Number(everydayUsage.mobileAnnualRenewalNpr) === 0
              ? "mint"
              : "default"
          }
          href="#mobile-breakdown"
        />
      </StitchKeyStrip>

      {/* Full-width Savings Accounts table with verification status dots */}
      <StitchCard
        id="savings-breakdown"
        headingId="savings-card-heading"
        flush
        title="Savings accounts"
        right={
          savings.state !== "decoded" ? (
            <StitchStatus tone="neutral">
              <StitchMissing label="No savings reading" />
            </StitchStatus>
          ) : undefined
        }
      >
        {savings.state === "decoded" && savings.annualPercent ? (
          <StitchTableWrap caption="Savings accounts">
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">Min balance</th>
                <th scope="col">Below-min fee</th>
                <th scope="col">Status</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  Rate
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  {savings.account}
                  {savings.source && (
                    <small>
                      <a href={savings.source} rel="noreferrer">
                        Rate notice
                      </a>
                      {savings.minimumSource && (
                        <>
                          {" · "}
                          <a href={savings.minimumSource} rel="noreferrer">
                            Account terms
                          </a>
                        </>
                      )}
                    </small>
                  )}
                </th>
                <td>
                  {savings.minimumNpr == null ? (
                    <StitchMissing label="Minimum balance not in this reading" />
                  ) : Number(savings.minimumNpr) === 0 ? (
                    "NPR 0"
                  ) : (
                    amountText(savings.minimumNpr)
                  )}
                </td>
                <td>
                  {savings.belowMinimumFeeNpr === undefined ? (
                    <StitchMissing label="No below-minimum fee reading" />
                  ) : Number(savings.belowMinimumFeeNpr) === 0 ? (
                    "Free"
                  ) : (
                    amountText(savings.belowMinimumFeeNpr)
                  )}
                </td>
                <td>
                  <StitchStatus
                    tone={
                      savingsFresh === "due-for-recheck" ? "tangerine" : "mint"
                    }
                  >
                    {savingsFresh === "due-for-recheck"
                      ? "Due recheck"
                      : "Verified"}
                  </StitchStatus>
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className="st-val-blue">
                    {numberText(savings.annualPercent, 2)}%
                  </span>
                </td>
              </tr>
            </tbody>
          </StitchTableWrap>
        ) : (
          <div style={{ padding: "18px 20px" }}>
            <p className="st-card-meta">
              {savings.note ? local(savings.note) : t("noSavingsReading")}
            </p>
          </div>
        )}
      </StitchCard>

      {/* Balanced 2-column Fixed Deposits + Dollar Card Fees */}
      <div className="st-grid-2">
        <StitchCard
          id="fd-breakdown"
          headingId="fd-card-heading"
          title="Fixed deposits"
          right={
            observedFd ? (
              <StitchStatus tone="blue">Observed</StitchStatus>
            ) : (
              <StitchStatus tone="neutral">
                <StitchMissing label="No fixed-deposit rate reading" />
              </StitchStatus>
            )
          }
        >
          {fixedDeposits.observations.some((o) => o.status === "observed") ? (
            <StitchKvList
              items={fixedDeposits.observations
                .filter((o) => o.status === "observed")
                .map((obs, idx) => ({
                  key: `${idx}-${obs.channel ?? "std"}`,
                  label: obs.locator ?? formatFdChannel(obs.channel),
                  sub: (
                    <>
                      {obs.effectiveLabel ?? verificationDate(obs.checkedOn)}
                      <RecheckNote
                        checkedOn={obs.checkedOn}
                        kind="rate"
                        today={today}
                      />
                    </>
                  ),
                  value: obs.annualRate ? (
                    `${numberText(obs.annualRate, 2)}%`
                  ) : (
                    <StitchMissing label="No fixed-deposit rate reading" />
                  ),
                }))}
            />
          ) : (
            <p className="st-card-meta">
              {fixedDeposits.note
                ? local(fixedDeposits.note)
                : t("termNotRead")}
            </p>
          )}
          {fixedDeposits.observations[0]?.source && (
            <a
              className="st-link-blue"
              href={fixedDeposits.observations[0].source}
              rel="noreferrer"
            >
              Official rate notice
            </a>
          )}
        </StitchCard>

        <StitchCard
          id="card-breakdown"
          headingId="card-breakdown-heading"
          title="Dollar card fees"
          right={
            dollarCards.readings.length > 0 ? (
              <StitchStatus tone="mint">Decoded</StitchStatus>
            ) : (
              <StitchStatus tone="neutral">
                <StitchMissing label="No dollar-card tariff reading" />
              </StitchStatus>
            )
          }
        >
          {dollarCards.readings.length > 0 ? (
            dollarCards.readings.map((reading) => (
              <div key={reading.product}>
                <p className="st-card-meta">
                  {reading.product} · {local(reading.edition)}
                  <RecheckNote
                    checkedOn={readingCheckedOn(reading)}
                    kind="tariff"
                    today={today}
                  />
                </p>
                <TariffDetails tariff={reading} />
              </div>
            ))
          ) : (
            <p className="st-card-meta">{t("noDecodedTariff")}</p>
          )}
        </StitchCard>
      </div>

      {/* Full-width 4-column Mobile & everyday ATM strip */}
      <section id="mobile-breakdown" aria-label="Mobile and everyday ATM fees">
        <StitchKeyStrip columns={4}>
          <StitchKeyCell
            label="Mobile annual fee"
            value={
              everydayUsage.mobileAnnualRenewalNpr !== null ? (
                Number(everydayUsage.mobileAnnualRenewalNpr) === 0 ? (
                  "Free"
                ) : (
                  amountText(String(everydayUsage.mobileAnnualRenewalNpr))
                )
              ) : (
                <StitchMissing label="No mobile banking renewal reading" />
              )
            }
            sub={
              mobileFirst?.product ?? (
                <StitchMissing label="No mobile banking tariff reading" />
              )
            }
          />
          <StitchKeyCell
            label="Mobile sign-up"
            value={
              mobileSignup ? (
                Number(mobileSignup.value) === 0 ? (
                  "Free"
                ) : (
                  amountText(mobileSignup.value, "NPR")
                )
              ) : (
                <StitchMissing label="No mobile banking registration reading" />
              )
            }
            sub="One-time registration"
          />
          <StitchKeyCell
            label="PIN reset"
            value={
              mobilePin ? (
                Number(mobilePin.value) === 0 ? (
                  "Free"
                ) : (
                  amountText(mobilePin.value, "NPR")
                )
              ) : (
                <StitchMissing label="No mobile PIN reset reading" />
              )
            }
            sub={
              mobilePin ? (
                formatPinChannel(mobilePin.pinResetChannel)
              ) : (
                <StitchMissing label="No mobile PIN reset channel reading" />
              )
            }
          />
          <StitchKeyCell
            label="Other-bank ATM"
            value={
              everydayUsage.atmOffUsPerWithdrawalNpr !== null ? (
                amountText(String(everydayUsage.atmOffUsPerWithdrawalNpr))
              ) : (
                <StitchMissing label="No off-us ATM fee reading" />
              )
            }
            sub="Per withdrawal in Nepal"
          />
        </StitchKeyStrip>
      </section>

      {(mobileBanking.readings.length > 0 ||
        everydayUsage.tariff ||
        otherTerms.length > 0 ||
        gaps.length > 0) && (
        <div className="st-disclosure-stack">
          {mobileBanking.readings.length > 0 && (
            <StitchDisclosure
              title="Mobile banking fee schedule"
              count={mobileBanking.readings[0]?.product}
            >
              {mobileBanking.readings.map((reading) => (
                <div key={reading.product} style={{ marginTop: 10 }}>
                  <p className="st-card-meta">
                    {local(reading.edition)}
                    <RecheckNote
                      checkedOn={readingCheckedOn(reading)}
                      kind="tariff"
                      today={today}
                    />
                  </p>
                  <TariffDetails tariff={reading} />
                </div>
              ))}
            </StitchDisclosure>
          )}
          {everydayUsage.tariff && (
            <StitchDisclosure title="Everyday ATM, debit & e-commerce terms">
              <div style={{ marginTop: 8 }}>
                <StitchKvList
                  items={[
                    ...(everydayUsage.tariff.atmIndiaNpr !== null ||
                    everydayUsage.tariff.indiaNote
                      ? [
                          {
                            key: "india-atm",
                            label: "India ATM withdrawal",
                            sub: everydayUsage.tariff.indiaNote
                              ? local(everydayUsage.tariff.indiaNote)
                              : undefined,
                            value:
                              everydayUsage.tariff.atmIndiaNpr !== null
                                ? amountText(
                                    String(everydayUsage.tariff.atmIndiaNpr),
                                  )
                                : "See note",
                          },
                        ]
                      : []),
                    ...(everydayUsage.tariff.debitAnnualNpr !== null ||
                    everydayUsage.tariff.debitNote
                      ? [
                          {
                            key: "debit",
                            label: "Debit card / yr",
                            sub: everydayUsage.tariff.debitNote
                              ? local(everydayUsage.tariff.debitNote)
                              : undefined,
                            value:
                              everydayUsage.tariff.debitAnnualNpr !== null
                                ? Number(
                                    everydayUsage.tariff.debitAnnualNpr,
                                  ) === 0
                                  ? "Free"
                                  : amountText(
                                      String(
                                        everydayUsage.tariff.debitAnnualNpr,
                                      ),
                                    )
                                : "See note",
                          },
                        ]
                      : []),
                    ...(everydayUsage.tariff.ecomAnnualNpr !== null ||
                    everydayUsage.tariff.ecomNote
                      ? [
                          {
                            key: "ecom",
                            label: "Domestic e-commerce / yr",
                            sub: everydayUsage.tariff.ecomNote
                              ? local(everydayUsage.tariff.ecomNote)
                              : undefined,
                            value:
                              everydayUsage.tariff.ecomAnnualNpr !== null
                                ? Number(everydayUsage.tariff.ecomAnnualNpr) ===
                                  0
                                  ? "Free"
                                  : amountText(
                                      String(
                                        everydayUsage.tariff.ecomAnnualNpr,
                                      ),
                                    )
                                : "See note",
                          },
                        ]
                      : []),
                    ...(everydayUsage.tariff.pinNote
                      ? [
                          {
                            key: "pin-note",
                            label: "PIN reset notes",
                            value: local(everydayUsage.tariff.pinNote),
                          },
                        ]
                      : []),
                  ]}
                />
              </div>
            </StitchDisclosure>
          )}
          {gaps.length > 0 && (
            <StitchDisclosure
              title="Data gaps recorded"
              count={`${numberText(gaps.length)} source gaps`}
            >
              <StitchKvList
                items={gaps.map((gap) => ({
                  key: gap.product,
                  label: local(coverageLabels[gap.product]),
                  sub: local(gap.note),
                  value: (
                    <StitchStatus tone="neutral">
                      {formatState(gap.state)}
                    </StitchStatus>
                  ),
                }))}
              />
            </StitchDisclosure>
          )}
          {otherTerms.length > 0 && (
            <StitchDisclosure
              title="Other published terms"
              count={numberText(otherTerms.length)}
            >
              <StitchKvList
                items={otherTerms.map((term) => ({
                  key: term.subject,
                  label: term.subject,
                  value: (
                    <span>
                      {term.detail}{" "}
                      <a
                        href={term.url}
                        rel="noreferrer"
                        className="st-link-blue"
                      >
                        Source
                      </a>
                    </span>
                  ),
                }))}
              />
            </StitchDisclosure>
          )}
        </div>
      )}

      {/* Key locations & auto-sync observation strip */}
      {(locationChips.length > 0 || autoObs?.fd12 || autoObs?.savings) && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            alignItems: "center",
            fontSize: 13,
            color: "var(--st-ink-muted, #525252)",
            marginBottom: 4,
          }}
        >
          {locationChips.length > 0 && (
            <>
              <span>Locations:</span>
              {locationChips.map((loc) => (
                <span key={loc.label} className="st-info-chip">
                  {loc.label}
                  {loc.count > 0 ? ` (${loc.count})` : ""}
                </span>
              ))}
            </>
          )}
          {autoObs?.status === "auto-observed" && autoObs.effectiveLabel && (
            <span className="st-tag st-tag-blue">
              Auto-read · {autoObs.effectiveLabel}
            </span>
          )}
          {autoObs?.latestMediaUrl && (
            <a
              href={autoObs.latestMediaUrl}
              rel="noreferrer"
              className="st-link-blue"
            >
              Latest notice (PDF/image)
            </a>
          )}
        </div>
      )}

      {/* Compact metadata footer */}
      <footer className="st-meta-foot">
        <span>{bank.area}</span>
        {breakdown.bank.paidUpCrore && (
          <>
            <span>·</span>
            <span>
              Paid-up capital: NPR {numberText(breakdown.bank.paidUpCrore, 2)}{" "}
              crore
            </span>
          </>
        )}
        {bank.coverage.branches > 0 && (
          <>
            <span>·</span>
            <Link href={`${home}/branches?bank=${bank.id}`}>
              {numberText(bank.coverage.branches)} branches
            </Link>
          </>
        )}
        <span>·</span>
        <span>
          {numberText(officialSources.length)} official{" "}
          {officialSources.length === 1 ? "source" : "sources"}
        </span>
        {(bank.kind === "commercial" || bank.kind === "development") && (
          <>
            <span>·</span>
            <a href={registrySource} rel="noreferrer">
              NRB registry
            </a>
          </>
        )}
        {grievanceSource && (
          <>
            <span>·</span>
            <a href={grievanceSource.portalUrl} rel="noreferrer">
              Grievance officer
            </a>
          </>
        )}
        <span>·</span>
        <Link href={`${home}/methodology`}>How we check</Link>
      </footer>
    </StitchPage>
  );
}
