"use client";

import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { bankKindLabels, type BankKind } from "../data/banks";
import {
  matchInstitutionsByLocation,
  popularLocations,
  type LocationMatchKind,
} from "../data/locations";
import { BankMonogram } from "./bank-avatar";
import { moneyPath, numberText } from "./copy";
import { StitchButton, StitchEmptyState } from "./stitch-primitives";

export type BranchBankRow = {
  id: string;
  name: string;
  kind: BankKind;
  office: string;
  area: string;
  branches: number;
  mobileApp?: string;
  serviceCenterNote?: string;
};

const DEFAULT_VISIBLE = 12;

function matchLabel(
  kind: LocationMatchKind,
  count: number,
  isHeadOffice: boolean,
): string {
  if (kind === "branch-listed") {
    return `${numberText(count)} ${count === 1 ? "branch" : "branches"}${isHeadOffice ? " · HQ" : ""}`;
  }
  if (kind === "head-office") return "Head office";
  if (kind === "service-area") return "Service area";
  return "Licensed area";
}

export function BranchesDirectory({ rows }: { rows: BranchBankRow[] }) {
  const [query, setQuery] = useState("");
  const [activeClass, setActiveClass] = useState<"all" | BankKind>("all");
  const [locationId, setLocationId] = useState("");
  const [coverage, setCoverage] = useState<"all" | "nationwide" | "regional">(
    "all",
  );
  const [sortBy, setSortBy] = useState<"branches" | "name">("branches");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const rowById = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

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

  const locationResult = useMemo(
    () => (locationId ? matchInstitutionsByLocation(locationId) : null),
    [locationId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (locationResult) {
      return locationResult.matches
        .map((m) => {
          const row = rowById.get(m.bank.id);
          if (!row) return null;
          return { row, match: m };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .filter(({ row }) => {
          if (activeClass !== "all" && row.kind !== activeClass) return false;
          const isNationwide = row.area.toLowerCase() === "nationwide";
          if (coverage === "nationwide" && !isNationwide) return false;
          if (coverage === "regional" && isNationwide) return false;
          if (
            q &&
            !row.name.toLowerCase().includes(q) &&
            !row.office.toLowerCase().includes(q) &&
            !row.area.toLowerCase().includes(q) &&
            !(row.mobileApp ?? "").toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        });
    }

    const list = rows.filter((r) => {
      if (activeClass !== "all" && r.kind !== activeClass) return false;
      const isNationwide = r.area.toLowerCase() === "nationwide";
      if (coverage === "nationwide" && !isNationwide) return false;
      if (coverage === "regional" && isNationwide) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.office.toLowerCase().includes(q) &&
        !r.area.toLowerCase().includes(q) &&
        !(r.mobileApp ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list
      .slice()
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (b.branches !== a.branches) return b.branches - a.branches;
        return a.name.localeCompare(b.name);
      })
      .map((row) => ({ row, match: null }));
  }, [rows, rowById, locationResult, activeClass, coverage, query, sortBy]);

  const visible =
    showAll || query.trim().length > 0 || locationId
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  const selectedLocation = locationResult?.location;

  return (
    <section
      aria-label="Institutions and location directory"
      className="st-dir-surface"
    >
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
            placeholder="Search bank, co-op, app, or city..."
            aria-label="Search banks, finance companies, cooperatives, and regions"
          />
        </div>

        <select
          className="st-select"
          aria-label="Find institutions near a city or district"
          value={locationId}
          onChange={(e) => {
            setLocationId(e.target.value);
            setShowAll(false);
          }}
        >
          <option value="">All locations</option>
          {popularLocations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.label}
            </option>
          ))}
        </select>

        <select
          className="st-select"
          aria-label="Filter by institution class"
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

        {!locationId && (
          <select
            className="st-select"
            aria-label="Sort institutions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="branches">Most branches</option>
            <option value="name">A – Z</option>
          </select>
        )}
      </div>

      {selectedLocation && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 20px",
            background: "var(--st-bg-subtle, #f7f7f9)",
            fontSize: 13,
            color: "var(--st-ink-muted, #525252)",
          }}
        >
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <MapPin size={14} aria-hidden="true" />
            <span>
              <strong style={{ color: "var(--st-ink, #0a0a0a)" }}>
                {selectedLocation.label}
              </strong>{" "}
              ({selectedLocation.province}) · {numberText(filtered.length)}{" "}
              matched from branch records, HQ, service areas &amp; licences
            </span>
          </span>
          <button
            type="button"
            onClick={() => setLocationId("")}
            className="st-link-blue"
            style={{
              background: "none",
              border: 0,
              cursor: "pointer",
              padding: 0,
            }}
          >
            Clear
          </button>
        </div>
      )}

      <div className="st-col-head st-cols-branch" aria-hidden="true">
        <span>Institution</span>
        <span>{locationId ? "Match" : "Branches"}</span>
        <span>Type</span>
        <span className="st-text-right">Action</span>
      </div>

      {visible.length === 0 ? (
        <StitchEmptyState
          title="No institutions match your filters"
          description="Try clearing your search, location, or type filter."
        />
      ) : (
        <div>
          {visible.map(({ row, match }) => {
            const isRegional = row.area.toLowerCase() !== "nationwide";
            const tone =
              row.kind === "cooperative"
                ? "mint"
                : isRegional
                  ? "tangerine"
                  : "blue";
            return (
              <div className="st-row st-cols-branch" key={row.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram id={row.id} name={row.name} tone={tone} />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${row.id}`}
                        className="st-row-bank-link"
                      >
                        {row.name}
                      </Link>
                      <span className="st-row-sub">
                        {row.office}
                        {row.mobileApp ? ` · ${row.mobileApp}` : ""}
                        {isRegional && (
                          <span className="st-tag st-tag-tangerine">
                            Regional · {row.area}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="st-row-mobile-val">
                    {match
                      ? matchLabel(
                          match.matchKind,
                          match.ipsBranchCount,
                          match.isHeadOffice,
                        )
                      : row.branches > 0
                        ? numberText(row.branches)
                        : row.serviceCenterNote
                          ? "Listed"
                          : "Not listed"}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">
                    {locationId ? "Match" : "Branches"}
                  </span>
                  <span className="st-tabular">
                    {match ? (
                      <span
                        className={
                          match.matchKind === "licensed-only"
                            ? "st-val-muted"
                            : match.matchKind === "branch-listed"
                              ? "st-val-blue"
                              : "st-val-mint"
                        }
                      >
                        {matchLabel(
                          match.matchKind,
                          match.ipsBranchCount,
                          match.isHeadOffice,
                        )}
                      </span>
                    ) : row.branches > 0 ? (
                      numberText(row.branches)
                    ) : row.serviceCenterNote ? (
                      <span className="st-val-muted">
                        {row.serviceCenterNote}
                      </span>
                    ) : (
                      <span className="st-val-muted">Not in IPS list</span>
                    )}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Type</span>
                  <span>{bankKindLabels[row.kind]}</span>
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
          Showing {visible.length} of {filtered.length} institutions
        </span>
        {query.trim().length === 0 &&
          !locationId &&
          filtered.length > DEFAULT_VISIBLE && (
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
