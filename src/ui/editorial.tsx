import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { moneyPath, t, type Locale } from "./copy";

export function Editorial({
  locale,
  title,
  eyebrow,
  lede,
  back,
  actions,
  children,
}: {
  locale: Locale;
  title: string;
  eyebrow?: string;
  lede?: string;
  back?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="container editorial workspace-page">
      <div className="page-top-bar">
        <div className="trail">
          <Link href={back ?? moneyPath(locale)}>
            <ArrowLeft size={17} aria-hidden /> {t(locale, "back")}
          </Link>
        </div>
        {actions && <div className="page-top-actions">{actions}</div>}
      </div>
      <header className="page-hero-head">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lede && <p className="page-lede">{lede}</p>}
      </header>
      <div className="page-stack">{children}</div>
    </div>
  );
}
