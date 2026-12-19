import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { reviewDemo, type ReviewStep } from "../editorial/demo";
import { amountText, moneyPath } from "./copy";
import { Editorial } from "./editorial";

export async function ReviewLab({
  params,
  searchParams,
}: {
  params: Promise<{}>;
  searchParams: Promise<{ step?: string | string[] }>;
}) {
  const { step: query } = await searchParams;
  const step = (
    typeof query === "string" && /^[0-4]$/.test(query) ? Number(query) : 0
  ) as ReviewStep;
  const { candidate, previousNet, currentNet } = reviewDemo(step);
  const steps = [
    "Candidate ready",
    "First approval recorded",
    "Second approval recorded",
    "Example published",
    "Conflicting offer withheld",
  ];
  const actions = [
    "Simulate first review",
    "Simulate independent review",
    "Publish demo release",
    "Simulate conflicting notice",
  ];
  const path = moneyPath() + "/review-lab";
  const entries = [
    ["Previous annual rate", candidate.before!.rate + "%"],
    ["Proposed annual rate", candidate.after!.rate + "%"],
    ["Effective date (AD)", candidate.after!.effective],
    ["Previous estimated net interest", amountText(previousNet!)],
    [
      "Current estimated net interest",
      currentNet ? amountText(currentNet) : "Withheld from comparison",
    ],
  ];
  return (
    <Editorial
      title="Source review walkthrough"
      back={moneyPath() + "/coverage"}
    >
      <div className="demo-banner">
        {"Local simulation · fictional notices"}
      </div>
      <section>
        <h2>{steps[step]}</h2>
        <p>
          {"Individual fixed deposit scenario. NPR 1,00,000 for 12 months, paid at maturity."}
        </p>
        <dl className="line-list">
          {entries.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>
          {"Evidence location"} ·{" "}
          {"Fictional rate notice, Alder Example row"}
        </p>
        {candidate.decisions.length > 0 && (
          <ol>
            {candidate.decisions.map((decision, index) => (
              <li key={decision.actor}>
                {`Reviewer ${index + 1} approved`}
              </li>
            ))}
          </ol>
        )}
        <div className="row-links">
          {step < 4 && (
            <Link
              className="button primary"
              href={path + "?step=" + (step + 1)}
            >
              {actions[step]}
            </Link>
          )}
          {step > 0 && (
            <Link href={path}>
              <RotateCcw size={16} aria-hidden />{" "}
              {"Restart simulation"}
            </Link>
          )}
        </div>
      </section>
    </Editorial>
  );
}
