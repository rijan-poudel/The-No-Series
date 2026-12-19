import Link from "next/link";
import { moneyPath, numberText, t } from "./copy";
import { InfoTip } from "./info-tip";
import {
  DollarCardIllustration,
  HeroMascot,
  MobileBankIllustration,
  VaultIllustration,
} from "./intent-illustrations";

export function MoneyHome({
  bankCount,
}: {
  bankCount: number;
}) {
  const home = moneyPath();

  return (
    <div className="home-canvas">
      <div className="container home-stage">
        <header className="home-hero">
          <div className="home-hero-copy">
            <div className="hero-meta-row">
              <span className="hero-stamp-pill">
                {t("homeBadgeEyebrow")} ·{" "}
                {numberText(bankCount)} {t("banksUnit")}
              </span>
              <InfoTip label="About this site">
                <p>{t("homeSubtitle")}</p>
              </InfoTip>
            </div>
            <h1>{t("homeQuestion")}</h1>
          </div>
          <div className="home-hero-mascot">
            <HeroMascot />
          </div>
        </header>

        <nav
          className="intent-stage"
          aria-label="Choose what you need"
        >
          <Link
            href={home + "/fixed-deposits?term=12&payout=maturity"}
            className="intent-tile intent-tile-park"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-matcha">
                {t("intentParkMeta")}
              </span>
              <div className="intent-tile-art">
                <VaultIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t("intentParkTitle")}</h2>
            </div>
            <span className="intent-pill-cta">
              {t("intentParkCta")}
            </span>
          </Link>

          <Link
            href={home + "/dollar-cards?fee=issuance&form=virtual"}
            className="intent-tile intent-tile-dollar"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-yellow">
                {t("intentDollarMeta")}
              </span>
              <div className="intent-tile-art">
                <DollarCardIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t("intentDollarTitle")}</h2>
            </div>
            <span className="intent-pill-cta">
              {t("intentDollarCta")}
            </span>
          </Link>

          <Link
            href={home + "/mobile-banking"}
            className="intent-tile intent-tile-mobile"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-pink">
                {t("intentMobileMeta")}
              </span>
              <div className="intent-tile-art">
                <MobileBankIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t("intentMobileTitle")}</h2>
            </div>
            <span className="intent-pill-cta">
              {t("intentMobileCta")}
            </span>
          </Link>
        </nav>

        <div className="home-quick-bar">
          <Link href={home + "/compare"} className="hero-outline-pill">
            {t("homeComparePill")}
          </Link>
          <div className="hero-text-links">
            <Link href={home + "/savings"} className="hero-text-link">
              {t("homeSavingsLink")}
            </Link>
            <Link href={home + "/coverage"} className="hero-text-link">
              {t("homeBrowseAllStart")} {numberText(bankCount)}{" "}
              {t("homeBrowseAllEnd")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
