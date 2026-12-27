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
            </div>
            <span className="intent-pill-cta">
              {t(locale, "intentDollarCta")}
            </span>
          </Link>

          <Link
            href={home + "/savings"}
            className="intent-tile intent-tile-savings"
          >
            <div className="intent-tile-top">
              <span className="intent-stamp intent-stamp-matcha">
                {t(locale, "savingsNav")}
              </span>
              <div className="intent-tile-art">
                <svg
                  className="intent-art"
                  viewBox="0 0 96 76"
                  width="96"
                  height="76"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="11"
                    y="9"
                    width="74"
                    height="58"
                    rx="6"
                    fill="#b5c995"
                    stroke="#000000"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M22 22h52M22 34h34M22 46h43M22 58h24"
                    stroke="#000000"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="69"
                    cy="48"
                    r="11"
                    fill="#f4ed36"
                    stroke="#000000"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M69 41v14m-4-10c0-2 8-2 8 0s-8 2-8 5 8 2 8 0"
                    stroke="#000000"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
            <div className="intent-tile-body">
              <h2>{t(locale, "savingsAccounts")}</h2>
            </div>
            <span className="intent-pill-cta">
              {t(locale, "compareSavings")}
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
