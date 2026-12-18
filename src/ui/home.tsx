import Link from "next/link";
import { moneyPath, numberText, t, type Locale } from "./copy";
import { InfoTip } from "./info-tip";
import {
  DollarCardIllustration,
  HeroMascot,
  MobileBankIllustration,
  VaultIllustration,
} from "./intent-illustrations";

export function MoneyHome({
  locale,
  bankCount,
}: {
  locale: Locale;
  bankCount: number;
  savingsCount?: number;
  fdCount?: number;
  cardCount?: number;
  mobileCount?: number;
}) {
  const home = moneyPath(locale);

  return (
    <div className="home-canvas">
      <div className="container home-stage">
        <header className="home-hero">
          <div className="home-hero-copy">
            <div className="hero-meta-row">
              <span className="hero-stamp-pill">
                {t(locale, "homeBadgeEyebrow")} ·{" "}
                {numberText(locale, bankCount)} {t(locale, "banksUnit")}
              </span>
              <InfoTip
                label={locale === "ne" ? "थप जानकारी" : "About this site"}
              >
                <p>{t(locale, "homeSubtitle")}</p>
              </InfoTip>
            </div>
            <p className="home-kicker">{t(locale, "homeKicker")}</p>
            <h1>{t(locale, "homeQuestion")}</h1>
          </div>
          <div className="home-hero-mascot">
            <HeroMascot />
          </div>
        </header>

        <nav
          className="intent-stage"
          aria-label={
            locale === "ne" ? "मुख्य बैंकिङ लक्ष्यहरू" : "Choose what you need"
          }
        >
          <Link
            href={home + "/fixed-deposits?term=12&payout=maturity"}
            className="intent-tile intent-tile-park"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-matcha">
                {t(locale, "intentParkMeta")}
              </span>
              <div className="intent-tile-art">
                <VaultIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t(locale, "intentParkTitle")}</h2>
              <p>{t(locale, "intentParkDesc")}</p>
            </div>
            <span className="intent-pill-cta">
              {t(locale, "intentParkCta")}
            </span>
          </Link>

          <Link
            href={home + "/dollar-cards?fee=issuance&form=virtual"}
            className="intent-tile intent-tile-dollar"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-yellow">
                {t(locale, "intentDollarMeta")}
              </span>
              <div className="intent-tile-art">
                <DollarCardIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t(locale, "intentDollarTitle")}</h2>
              <p>{t(locale, "intentDollarDesc")}</p>
            </div>
            <span className="intent-pill-cta">
              {t(locale, "intentDollarCta")}
            </span>
          </Link>

          <Link
            href={home + "/mobile-banking"}
            className="intent-tile intent-tile-mobile"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-pink">
                {t(locale, "intentMobileMeta")}
              </span>
              <div className="intent-tile-art">
                <MobileBankIllustration />
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t(locale, "intentMobileTitle")}</h2>
              <p>{t(locale, "intentMobileDesc")}</p>
            </div>
            <span className="intent-pill-cta">
              {t(locale, "intentMobileCta")}
            </span>
          </Link>
        </nav>

        <div className="home-quick-bar">
          <Link href={home + "/compare"} className="hero-outline-pill">
            {t(locale, "homeComparePill")}
          </Link>
          <Link href={home + "/coverage"} className="hero-text-link">
            {t(locale, "homeBrowseAll")}
          </Link>
        </div>
      </div>
    </div>
  );
}
