import type { TariffReading } from "../data/tariffs";
import { readingCheckedOn } from "../data/checked-on";
import { amountText, local, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";

export function TariffDetails({
  tariff,
}: {
  tariff: TariffReading;
}) {
  return (
    <>
      <dl className="line-list tariff-lines">
        {tariff.charges.map(({ event, value, unit, minimumUsd }) => (
          <div key={event}>
            <dt>{local(event)}</dt>
            <dd>
              {unit === "percent"
                ? numberText(value) + "%"
                : amountText(value, unit)}
              {minimumUsd && (
                <small>
                  {t("feeMinimum")}{" "}
                  {amountText(minimumUsd, "USD")}
                </small>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="tariff-catch">{local(tariff.catch)}</p>
      <details className="paper-disclosure">
        <summary>{t("viewEvidence")}</summary>
        <a className="trust-link" href={tariff.source} rel="noreferrer">
          {local(tariff.edition)} · {tariff.section}
        </a>
        <RecheckNote
          checkedOn={readingCheckedOn(tariff)}
          kind="tariff"
        />
        {tariff.productPage && (
          <>
            <br />
            <a
              className="trust-link"
              href={tariff.productPage}
              rel="noreferrer"
            >
              {t("cardTerms")}
            </a>
          </>
        )}
      </details>
    </>
  );
}
