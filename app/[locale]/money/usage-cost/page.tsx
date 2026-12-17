import { completeByCost } from "../../../../src/domain/usage-cost";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { digits } from "../../../../src/domain/model";
import {
  everydayBankIds,
  type EverydayTariff,
} from "../../../../src/data/everyday-tariffs";
import type { CostBreakdown } from "../../../../src/data/market";
import {
  amountText,
  isLocale,
  local,
  moneyPath,
  t,
} from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import type { McpListBanksOutput } from "../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type UsageEstimateOutput = {
  ok: true;
  bank: { id: string; name: string };
  withdrawals: number;
  indiaWithdrawals: number;
  mobileRenewalIncluded: boolean;
  debitIncluded: boolean;
  ecomIncluded: boolean;
  pinResets: number;
  atm: number | null;
  indiaAtm: number | null;
  renewal: number | null;
  debit: number | null;
  ecom: number | null;
  pinReset: number | null;
  total: number | null;
  tariff?: EverydayTariff;
  source?: string;
};

type GetBankOutput = { breakdown: CostBreakdown };

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "usageCost", "usageScope");
}

function parseWhole(
  value: string | string[] | undefined,
  fallback: string,
  max: number,
) {
  const raw = value ?? fallback;
  if (typeof raw !== "string") return { raw: "", count: NaN, valid: false };
  const normalized = digits(raw.trim());
  const count = Number(normalized);
  const valid = /^\d{1,3}$/.test(normalized) && count <= max;
  return { raw, count, valid };
}

export default async function Usage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const fields = await searchParams;
  const submitted = fields.atm !== undefined;

  const atmInput = parseWhole(fields.atm, "12", 365);
  const indiaInput = parseWhole(fields.india, "0", 50);
  const pinInput = parseWhole(fields.pin, "0", 10);

  const mobile = submitted ? fields.mobile === "yes" : true;
  const debit = fields.debit === "yes";
  const ecom = fields.ecom === "yes";

  const listed = await callMcpTool<McpListBanksOutput>("money_list_banks", {
    limit: 100,
  });
  const selected = listed.banks.find((b) => b.id === fields.bank);
  if (fields.bank && !selected) notFound();

  const targetBanks = selected
    ? [selected]
    : listed.banks.filter((b) =>
        (everydayBankIds as readonly string[]).includes(b.id),
      );

  const allValid = atmInput.valid && indiaInput.valid && pinInput.valid;

  const estimates = allValid
    ? await Promise.all(
        targetBanks.map(async (b) => {
          const [estimate, detail] = await Promise.all([
            callMcpTool<UsageEstimateOutput>("money_estimate_usage_cost", {
              bank: b.id,
              withdrawals: atmInput.count,
              indiaWithdrawals: indiaInput.count,
              includeMobileRenewal: mobile,
              includeDebit: debit,
              includeEcom: ecom,
              pinResets: pinInput.count,
              everyday: true,
            }),
            callMcpTool<GetBankOutput>("money_get_bank", {
              bank: b.id,
              locale,
            }),
          ]);
          const publisher = detail.breakdown.officialSources.find(
            (s) =>
              s.kind === "rates" ||
              s.kind === "deposits" ||
              s.kind === "website",
          )?.url;
          return { bank: b, estimate, publisher };
        }),
      )
    : [];

  const complete = completeByCost(estimates);
  const base = moneyPath(locale);
  const price = (n: number | null) =>
    n === null ? t(locale, "mobileFeeUnknown") : amountText(locale, String(n));

  return (
    <Editorial
      locale={locale}
      title={t(locale, "usageCost")}
      lede={t(locale, "everydayGuideNote")}
    >
      <form className="pair-form" action={base + "/usage-cost"}>
        <label>
          {t(locale, "mobileFeeBank")}
          <select name="bank" defaultValue={selected?.id ?? ""}>
            <option value="">{t(locale, "costBanks")}</option>
            {listed.banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(locale, "domesticWithdrawals")}
          <input
            name="atm"
            inputMode="numeric"
            required
            maxLength={3}
            defaultValue={atmInput.raw}
          />
        </label>
        <label>
          {t(locale, "indiaWithdrawals")}
          <input
            name="india"
            inputMode="numeric"
            maxLength={2}
            defaultValue={indiaInput.raw}
          />
        </label>
        <label>
          {t(locale, "branchPinResets")}
          <input
            name="pin"
            inputMode="numeric"
            maxLength={2}
            defaultValue={pinInput.raw}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="mobile"
            value="yes"
            defaultChecked={mobile}
          />{" "}
          {t(locale, "includeRenewal")}
        </label>
        <label>
          <input
            type="checkbox"
            name="debit"
            value="yes"
            defaultChecked={debit}
          />{" "}
          {t(locale, "includeDebit")}
        </label>
        <label>
          <input
            type="checkbox"
            name="ecom"
            value="yes"
            defaultChecked={ecom}
          />{" "}
          {t(locale, "includeEcom")}
        </label>
        <button>{t(locale, "calculateCost")}</button>
      </form>

      {!atmInput.valid && <p role="alert">{t(locale, "withdrawalError")}</p>}
      {!indiaInput.valid && <p role="alert">{t(locale, "indiaAtmError")}</p>}
      {!pinInput.valid && <p role="alert">{t(locale, "pinResetError")}</p>}

      {complete.length > 1 && (
        <section className="cost-range">
          <strong>
            {locale === "ne"
              ? "छानिएका शुल्कको वार्षिक जम्मा"
              : "Annual totals for the fees you selected"}
          </strong>
          <small>
            {locale === "ne"
              ? "सबै छानिएका शुल्क खुलेका बैंक मात्र। तल सर्तहरू हेर्नुहोस्।"
              : "Only banks with every selected fee listed. Check the conditions below."}
          </small>
          {complete.map(({ bank, estimate }) => (
            <div key={bank.id}>
              <a href={"#cost-" + bank.id}>{bank.name}</a>
              <strong>{price(estimate.total)}</strong>
              <meter
                aria-label={bank.name}
                max={complete.at(-1)!.estimate.total || 1}
                value={estimate.total}
              />
            </div>
          ))}
        </section>
      )}
      {allValid && (
        <div className="panel-card">
          <div className="table-scroll">
            <table className="mobile-fee-table">
              <caption>{t(locale, "selectedCosts")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t(locale, "mobileFeeBank")}</th>
                  <th scope="col">ATM</th>
                  {indiaInput.count > 0 && (
                    <th scope="col">{t(locale, "indiaAtmLabel")}</th>
                  )}
                  {mobile && (
                    <th scope="col">{t(locale, "mobileAnnualFee")}</th>
                  )}
                  {debit && <th scope="col">{t(locale, "debitAnnualFee")}</th>}
                  {ecom && <th scope="col">{t(locale, "ecomAnnualFee")}</th>}
                  {pinInput.count > 0 && (
                    <th scope="col">{t(locale, "branchPinLabel")}</th>
                  )}
                  <th scope="col">{t(locale, "costTotal")}</th>
                </tr>
              </thead>
              <tbody>
                {estimates.map(({ bank, estimate, publisher }) => (
                  <tr key={bank.id} id={"cost-" + bank.id}>
                    <th scope="row">
                      <a href={base + "/banks/" + bank.id}>{bank.name}</a>
                      {(estimate.source ?? publisher) && (
                        <small>
                          <a href={estimate.source ?? publisher}>
                            {t(
                              locale,
                              estimate.source
                                ? "officialSchedule"
                                : "publisherSite",
                            )}
                          </a>
                        </small>
                      )}
                    </th>
                    <td>{price(estimate.atm)}</td>
                    {indiaInput.count > 0 && (
                      <td>
                        {price(estimate.indiaAtm)}
                        {estimate.tariff?.indiaNote && (
                          <small>
                            {local(locale, estimate.tariff.indiaNote)}
                          </small>
                        )}
                      </td>
                    )}
                    {mobile && (
                      <td>
                        {price(estimate.renewal)}
                        {estimate.tariff?.mobileNote && (
                          <small>
                            {local(locale, estimate.tariff.mobileNote)}
                          </small>
                        )}
                      </td>
                    )}
                    {debit && (
                      <td>
                        {price(estimate.debit)}
                        {estimate.tariff?.debitNote && (
                          <small>
                            {local(locale, estimate.tariff.debitNote)}
                          </small>
                        )}
                      </td>
                    )}
                    {ecom && (
                      <td>
                        {price(estimate.ecom)}
                        {estimate.tariff?.ecomNote && (
                          <small>
                            {local(locale, estimate.tariff.ecomNote)}
                          </small>
                        )}
                      </td>
                    )}
                    {pinInput.count > 0 && (
                      <td>
                        {price(estimate.pinReset)}
                        {estimate.tariff?.pinNote && (
                          <small>
                            {local(locale, estimate.tariff.pinNote)}
                          </small>
                        )}
                      </td>
                    )}
                    <td>
                      {estimate.total === null
                        ? t(locale, "costIncomplete")
                        : price(estimate.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Editorial>
  );
}
