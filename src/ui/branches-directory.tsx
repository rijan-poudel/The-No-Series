"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { BankMonogram } from "./bank-avatar";
import { moneyPath, numberText } from "./copy";
import { StitchButton, StitchEmptyState } from "./stitch-primitives";

export type BranchBankRow = {
  id: string;
  name: string;
  kind: "commercial" | "development";
  office: string;
  area: string;
  branches: number;
};

const DEFAULT_VISIBLE = 12;

export function BranchesDirectory({ rows }: { rows: BranchBankRow[] }) {
  const [query, setQuery] = useState("");
  const [activeClass, setActiveClass] = useState<
    "all" | "commercial" | "development"
  >("all");
  const [coverage, setCoverage] = useState<"all" | "nationwide" | "regional">(
    "all",
  );
  const [sortBy, setSortBy] = useState<"branches" | "name">("branches");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const commercialCount = rows.filter((r) => r.kind === "commercial").length;
  const devCount = rows.filter((r) => r.kind === "development").length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (activeClass !== "all" && r.kind !== activeClass) return false;
      const isNationwide = r.area.toLowerCase() === "nationwide";
      if (coverage === "nationwide" && !isNationwide) return false;
      if (coverage === "regional" && isNationwide) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.office.toLowerCase().includes(q) &&
        !r.area.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (b.branches !== a.branches) return b.branches - a.branches;
      return a.name.localeCompare(b.name);
    });
  }, [rows, activeClass, coverage, query, sortBy]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  return (
    <section aria-label="Bank branches directory" className="st-dir-surface">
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
            placeholder="Search banks, head office, or region..."
            aria-label="Search banks and regions"
          />
        </div>

        <div className="st-seg" role="group" aria-label="Bank class">
          <button
            type="button"
            className={`st-seg-btn${activeClass === "all" ? " is-active" : ""}`}
            aria-pressed={activeClass === "all"}
            onClick={() => {
              setActiveClass("all");
              setShowAll(false);
            }}
          >
            All {rows.length}
          </button>
          <button
            type="button"
            className={`st-seg-btn${activeClass === "commercial" ? " is-active" : ""}`}
            aria-pressed={activeClass === "commercial"}
            onClick={() => {
              setActiveClass("commercial");
              setShowAll(false);
            }}
          >
            Commercial {commercialCount}
          </button>
          <button
            type="button"
            className={`st-seg-btn${activeClass === "development" ? " is-active" : ""}`}
            aria-pressed={activeClass === "development"}
            onClick={() => {
              setActiveClass("development");
              setShowAll(false);
            }}
          >
            Development {devCount}
          </button>
        </div>

        <select
          className="st-select"
          aria-label="Filter by coverage area"
          value={coverage}
          onChange={(e) => {
            setCoverage(e.target.value as typeof coverage);
            setShowAll(false);
          }}
        >
          <option value="all">All coverage</option>
          <option value="nationwide">Nationwide</option>
          <option value="regional">Regional only</option>
        </select>

        <select
          className="st-select"
          aria-label="Sort banks"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
        >
          <option value="branches">Most branches</option>
          <option value="name">A – Z</option>
        </select>
      </div>

      <div className="st-col-head st-cols-branch" aria-hidden="true">
        <span>Bank</span>
        <span>Branches</span>
        <span>Class</span>
        <span className="st-text-right">Action</span>
      </div>

      {visible.length === 0 ? (
        <StitchEmptyState
          title="No banks match your filters"
          description="Try clearing your search or changing coverage filter."
        />
      ) : (
        <div>
          {visible.map((row) => {
            const isRegional = row.area.toLowerCase() !== "nationwide";
            return (
              <div className="st-row st-cols-branch" key={row.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram
                      id={row.id}
                      name={row.name}
                      tone={isRegional ? "tangerine" : "blue"}
                    />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${row.id}`}
                        className="st-row-bank-link"
                      >
                        {row.name}
                      </Link>
                      <span className="st-row-sub">
                        {row.office}
                        {isRegional && (
                          <span className="st-tag st-tag-tangerine">
                            Regional · {row.area}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="st-row-mobile-val">
                    {row.branches > 0 ? numberText(row.branches) : "Not listed"}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Branches</span>
                  <span className="st-tabular">
                    {row.branches > 0 ? (
                      numberText(row.branches)
                    ) : (
                      <span className="st-val-muted">Not listed</span>
                    )}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Class</span>
                  <span>
                    {row.kind === "commercial" ? "Class A" : "Class B"}
                  </span>
                </div>

                <div className="st-row-actions">
                  <Link href={`${home}/resolve`} className="st-row-reveal">
                    Report
                  </Link>
                  <Link
                    href={`${home}/banks/${row.id}`}
                    className="st-link-blue"
                  >
                    View
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="st-dir-bar-foot">
        <span>
          Showing {visible.length} of {filtered.length} banks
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
