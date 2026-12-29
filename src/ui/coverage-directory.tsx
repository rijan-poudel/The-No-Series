"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { bankKindLabels, type BankKind } from "../data/banks";
import { BankMonogram } from "./bank-avatar";
import { moneyPath } from "./copy";
import {
  StitchButton,
  StitchEmptyState,
  StitchStatus,
} from "./stitch-primitives";

export type CoverageDirectoryRow = {
  id: string;
  name: string;
  kind: BankKind;
  savings: string;
  fixedDeposits: string;
  dollarCards: string;
  mobileBanking: string;
  branches: number;
  freshness: "verified" | "due-recheck" | "missing";
};

const DEFAULT_VISIBLE = 12;

function statusLabel(state: string): {
  label: string;
  tone: "mint" | "blue" | "tangerine" | "neutral";
} {
  if (state === "decoded" || state === "listed") {
    return { label: "Verified", tone: "mint" };
  }
  if (state === "observed") {
    return { label: "Observed", tone: "blue" };
  }
  if (state === "unavailable") {
    return { label: "Unavailable", tone: "tangerine" };
  }
  if (state === "not-captured") {
    return { label: "Not captured", tone: "neutral" };
  }
  return { label: "Missing", tone: "neutral" };
}

export function CoverageDirectory({ rows }: { rows: CoverageDirectoryRow[] }) {
  const [query, setQuery] = useState("");
  const [activeClass, setActiveClass] = useState<"all" | BankKind>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "verified" | "due-recheck" | "missing"
  >("all");
  const [sortBy, setSortBy] = useState<"name" | "branches">("name");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const counts = useMemo(() => {
    const out: Record<BankKind, number> = {
      commercial: 0,
      development: 0,
      finance: 0,
      cooperative: 0,
    };
    for (const r of rows) out[r.kind]++;
    return out;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (activeClass !== "all" && r.kind !== activeClass) return false;
      if (statusFilter !== "all" && r.freshness !== statusFilter) return false;
      if (q && !r.name.toLowerCase().includes(q)) return false;
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "branches") {
        if (b.branches !== a.branches) return b.branches - a.branches;
      }
      return a.name.localeCompare(b.name);
    });
  }, [rows, activeClass, statusFilter, query, sortBy]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  return (
    <section aria-label="Coverage matrix" className="st-dir-surface">
      <div className="st-toolbar">
        <div className="st-search-wrap">
          <span className="st-search-icon" aria-hidden="true">
            <Search size={15} />
          </span>
          <input
            type="search"
            className="st-search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAll(false);
            }}
            placeholder="Search institutions..."
            aria-label="Search coverage matrix"
          />
        </div>

        <select
          className="st-select"
          aria-label="Filter by institution type"
          value={activeClass}
          onChange={(e) => {
            setActiveClass(e.target.value as "all" | BankKind);
            setShowAll(false);
          }}
        >
          <option value="all">All types ({rows.length})</option>
          <option value="commercial">Class A ({counts.commercial})</option>
          <option value="development">Class B ({counts.development})</option>
          <option value="finance">Class C ({counts.finance})</option>
          <option value="cooperative">Co-ops ({counts.cooperative})</option>
        </select>

        <select
          className="st-select"
          aria-label="Filter by verification status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as typeof statusFilter);
            setShowAll(false);
          }}
        >
          <option value="all">All statuses</option>
          <option value="verified">Verified</option>
          <option value="due-recheck">Due recheck</option>
          <option value="missing">Missing gaps</option>
        </select>

        <select
          className="st-select"
          aria-label="Sort institutions"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
        >
          <option value="name">A – Z</option>
          <option value="branches">Most branches</option>
        </select>
      </div>

      <div className="st-col-head st-cols-cov" aria-hidden="true">
        <span>Institution</span>
        <span>Savings</span>
        <span>Fixed deposit</span>
        <span>Dollar card</span>
        <span>Mobile</span>
      </div>

      {visible.length === 0 ? (
        <StitchEmptyState
          title="No institutions match your filters"
          description="Try clearing your search or choosing another status."
        />
      ) : (
        <div>
          {visible.map((row) => {
            const sav = statusLabel(row.savings);
            const fd = statusLabel(row.fixedDeposits);
            const card = statusLabel(row.dollarCards);
            const mob = statusLabel(row.mobileBanking);
            return (
              <div className="st-row st-cols-cov" key={row.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram
                      id={row.id}
                      name={row.name}
                      tone={
                        row.freshness === "verified"
                          ? "mint"
                          : row.freshness === "due-recheck"
                            ? "tangerine"
                            : "neutral"
                      }
                    />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${row.id}`}
                        className="st-row-bank-link"
                      >
                        {row.name}
                      </Link>
                      <span className="st-row-sub">
                        {bankKindLabels[row.kind]}
                        {row.freshness === "due-recheck" && (
                          <span className="st-tag st-tag-tangerine">
                            Due recheck
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Savings</span>
                  <StitchStatus tone={sav.tone}>{sav.label}</StitchStatus>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Fixed deposit</span>
                  <StitchStatus tone={fd.tone}>{fd.label}</StitchStatus>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Dollar card</span>
                  <StitchStatus tone={card.tone}>{card.label}</StitchStatus>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Mobile</span>
                  <StitchStatus tone={mob.tone}>{mob.label}</StitchStatus>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="st-dir-bar-foot">
        <span>
          Showing {visible.length} of {filtered.length} institutions
        </span>
        {query.trim().length === 0 && filtered.length > DEFAULT_VISIBLE && (
          <StitchButton
            type="button"
            variant="subtle"
            size="sm"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show top 12" : `Show all ${filtered.length}`}
          </StitchButton>
        )}
      </div>
    </section>
  );
}
