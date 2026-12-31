import Link from "next/link";
import { CircleDashed, ChevronDown, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { t } from "./copy";
import { StitchBackRow } from "./shell";

export type StitchTone = "neutral" | "mint" | "blue" | "tangerine";

export function tagClassName(tone: StitchTone = "neutral") {
  if (tone === "neutral") return "st-tag";
  return `st-tag st-tag-${tone}`;
}

export function StitchPage({
  backHref,
  narrow = false,
  demoBanner,
  children,
}: {
  backHref?: string;
  narrow?: boolean;
  demoBanner?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`st-page${narrow ? " st-page-narrow" : ""}`}>
      <StitchBackRow backHref={backHref} />
      {demoBanner}
      {children}
    </div>
  );
}

export function StitchDemoBanner({ extra }: { extra?: ReactNode }) {
  return (
    <div className="st-notice-banner" role="status">
      <span>{t("demo")}</span>
      {extra}
    </div>
  );
}

/**
 * Editorial page header placed directly on #F2F2F4 canvas.
 * Left: <h1> title + optional concise inline metadata.
 * Right: switcher, concise rule note, or primary action.
 */
export function EditorialHeader({
  title,
  meta,
  right,
  headingId = "page-title",
}: {
  title: ReactNode;
  meta?: ReactNode;
  right?: ReactNode;
  headingId?: string;
}) {
  return (
    <header className="st-ed-head" aria-labelledby={headingId}>
      <div className="st-ed-head-left">
        <h1 id={headingId}>{title}</h1>
        {meta && <p className="st-ed-meta">{meta}</p>}
      </div>
      {right && <div className="st-ed-head-right">{right}</div>}
    </header>
  );
}

export function StitchCard({
  id,
  headingId,
  title,
  meta,
  right,
  muted = false,
  flush = false,
  className = "",
  children,
}: {
  id?: string;
  headingId?: string;
  title?: ReactNode;
  meta?: ReactNode;
  right?: ReactNode;
  muted?: boolean;
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-labelledby={headingId}
      className={`st-card${muted ? " st-card-muted" : ""}${flush ? " st-card-flush" : ""}${className ? ` ${className}` : ""}`}
    >
      {(title || meta || right) && (
        <div className={`st-card-head${flush ? " st-card-head-inset" : ""}`}>
          <div>
            {title && <h2 id={headingId}>{title}</h2>}
            {meta && <p className="st-card-meta">{meta}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function StitchTag({
  tone = "neutral",
  children,
}: {
  tone?: StitchTone;
  children: ReactNode;
}) {
  return <span className={tagClassName(tone)}>{children}</span>;
}

export function StitchStatus({
  tone = "neutral",
  children,
}: {
  tone?: StitchTone;
  children: ReactNode;
}) {
  const dot =
    tone === "mint"
      ? "st-dot-mint"
      : tone === "tangerine"
        ? "st-dot-tangerine"
        : tone === "blue"
          ? "st-dot-blue"
          : "st-dot-muted";
  const textCls =
    tone === "neutral" ? "st-status" : `st-status st-status-${tone}`;
  return (
    <span className={textCls}>
      <span className={`st-dot ${dot}`} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

export function StitchMissing({ label = "No reading" }: { label?: string }) {
  return (
    <span
      className="st-missing-value"
      role="img"
      aria-label={label}
      title={label}
    >
      <CircleDashed size={15} strokeWidth={2} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

export function StitchKeyStrip({
  columns = 4,
  children,
}: {
  columns?: 2 | 3 | 4;
  children: ReactNode;
}) {
  return (
    <div className={`st-key-strip st-key-strip-${columns}`}>{children}</div>
  );
}

export function StitchKeyCell({
  label,
  value,
  sub,
  tone = "default",
  href,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "default" | "blue" | "mint";
  href?: string;
}) {
  const valCls =
    tone === "blue"
      ? "st-key-val st-key-val-blue"
      : tone === "mint"
        ? "st-key-val st-key-val-mint"
        : "st-key-val";
  const content = (
    <>
      <span className="st-key-label">{label}</span>
      <strong className={valCls}>{value}</strong>
      {sub && <span className="st-key-sub">{sub}</span>}
    </>
  );
  if (href) {
    return (
      <Link href={href} className="st-key-cell">
        {content}
      </Link>
    );
  }
  return <div className="st-key-cell">{content}</div>;
}

export function StitchButton({
  variant = "primary",
  size = "md",
  className = "",
  type = "submit",
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "surface" | "subtle" | "ink";
  size?: "sm" | "md";
}) {
  return (
    <button
      type={type}
      className={`st-btn st-btn-${variant}${size === "sm" ? " st-btn-sm" : ""}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function StitchLinkAction({
  href,
  variant = "surface",
  size = "md",
  external = false,
  className = "",
  children,
}: {
  href: string;
  variant?: "primary" | "surface" | "subtle" | "ink";
  size?: "sm" | "md";
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const cls = `st-btn st-btn-${variant}${size === "sm" ? " st-btn-sm" : ""}${className ? ` ${className}` : ""}`;
  if (external) {
    return (
      <a href={href} rel="noreferrer" className={cls}>
        <span>{children}</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function StitchTabNav({
  label,
  items,
}: {
  label: string;
  items: { href: string; label: ReactNode; active: boolean }[];
}) {
  return (
    <nav className="st-tabs" aria-label={label}>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`st-tab${item.active ? " is-active" : ""}`}
          aria-current={item.active ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function StitchDisclosure({
  id,
  title,
  count,
  defaultOpen = false,
  children,
}: {
  id?: string;
  title: ReactNode;
  count?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details id={id} className="st-disclosure" open={defaultOpen}>
      <summary className="st-disclosure-sum">
        <span className="st-disclosure-title">
          <span>{title}</span>
          {count !== undefined && (
            <span className="st-disclosure-count">{count}</span>
          )}
        </span>
        <ChevronDown
          size={18}
          className="st-disclosure-chev"
          aria-hidden="true"
        />
      </summary>
      <div className="st-disclosure-body">{children}</div>
    </details>
  );
}

export function StitchKvList({
  items,
  columns = 1,
  className = "",
}: {
  items: {
    key: string;
    label: ReactNode;
    value: ReactNode;
    sub?: ReactNode;
  }[];
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <dl
      className={`st-kv-list${columns === 2 ? " st-kv-list-2col" : ""}${className ? ` ${className}` : ""}`}
    >
      {items.map((item) => (
        <div className="st-kv-row" key={item.key}>
          <dt>
            <span>{item.label}</span>
            {item.sub && <small>{item.sub}</small>}
          </dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function StitchTableWrap({
  caption,
  children,
}: {
  caption?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="st-table-wrap">
      <table className="st-table">
        {caption && <caption className="visually-hidden">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function StitchStepsSurface({
  steps,
}: {
  steps: { title: ReactNode; body?: ReactNode }[];
}) {
  return (
    <ol className="st-steps-surface">
      {steps.map((step, idx) => (
        <li className="st-steps-item" key={idx}>
          <span className="st-steps-num">
            {String(idx + 1).padStart(2, "0")}
          </span>
          <h2 className="st-steps-title">{step.title}</h2>
          {step.body && <p className="st-steps-body">{step.body}</p>}
        </li>
      ))}
    </ol>
  );
}

export function StitchEmptyState({
  title,
  description,
  action,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="st-empty-state">
      <p className="st-empty-title">{title}</p>
      {description && <p className="st-empty-desc">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
