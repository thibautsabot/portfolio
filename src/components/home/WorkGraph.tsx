import { career } from "@/content";

/**
 * Career as a readable `git log --graph`: main is the job history, EdenBeat is a branch that forks and merges back.
 * Each row shows company, role, dates and a summary up front; the rest is one click away.
 */

type MainSeg = "full" | "fromDot" | "toDot";
type BranchSeg = "none" | "full" | "mergeIn" | "forkFromDot";
type Row = {
  id: string;
  lane: 0 | 1;
  main: MainSeg;
  branch: BranchSeg;
  hash: string;
  refs?: { kind: "head" | "tag" | "branch"; label: string }[];
  title: string;
  role?: string;
  when: string;
  summary: string;
  more?: string[];
  tags?: string[];
  url?: string;
  minor?: boolean;
};

const [qonto, lbcLead, lbcDev, matters, edenbeat, grandLyon] = career;

const job = (r: (typeof career)[number]) => ({
  title: r.company,
  role: r.title,
  when: r.period,
  summary: r.points[0],
  more: r.points.slice(1),
  tags: r.tags,
  url: r.url,
});

const ROWS: Row[] = [
  { id: "qonto", lane: 0, main: "fromDot", branch: "none", hash: "9f6ad3c", refs: [{ kind: "head", label: "HEAD → main" }], ...job(qonto) },
  { id: "lead", lane: 0, main: "full", branch: "none", hash: "c1e1853", refs: [{ kind: "tag", label: "lead" }], ...job(lbcLead) },
  { id: "dev", lane: 0, main: "full", branch: "none", hash: "fd5f8af", ...job(lbcDev) },
  {
    id: "epitech",
    lane: 0,
    main: "full",
    branch: "mergeIn",
    hash: "c714adc",
    refs: [{ kind: "branch", label: "epitech" }, { kind: "tag", label: "masters-degree" }],
    title: "Epitech",
    role: "Master's degree, software development",
    when: "2012 – 2017",
    summary: "Studied in parallel with my first jobs and co-founding EdenBeat, then merged it all back into main.",
  },
  { id: "matters", lane: 0, main: "full", branch: "full", hash: "5c293d4", ...job(matters) },
  { id: "edenbeat", lane: 0, main: "full", branch: "full", hash: "e7a99c6", ...job(edenbeat), role: "Co-founder, developer" },
  { id: "lyon", lane: 0, main: "full", branch: "full", hash: "8f39c93", refs: [{ kind: "tag", label: "first-job" }], ...job(grandLyon) },
  { id: "init", lane: 0, main: "toDot", branch: "forkFromDot", hash: "778f72d", title: "Initial commit", when: "2012", summary: "Enrolled at Epitech and branched off to study.", minor: true },
];

const LANE_W = 22;
const DOT_Y = 30;
const CURVE = 20;
const RAIL_W = LANE_W * 2 + 4;
const x = (lane: number) => lane * LANE_W + LANE_W / 2;

function Rail({ row }: { row: Row }) {
  const lines: React.CSSProperties[] = [];
  const mainStyle = { left: x(0) };
  if (row.main === "full") lines.push({ ...mainStyle, top: 0, bottom: 0 });
  if (row.main === "fromDot") lines.push({ ...mainStyle, top: DOT_Y, bottom: 0 });
  if (row.main === "toDot") lines.push({ ...mainStyle, top: 0, height: DOT_Y });

  const branch: React.CSSProperties[] = [];
  if (row.branch === "full") branch.push({ left: x(1), top: 0, bottom: 0 });
  if (row.branch === "mergeIn") branch.push({ left: x(1), top: DOT_Y + CURVE, bottom: 0 });
  if (row.branch === "forkFromDot") branch.push({ left: x(1), top: 0, height: DOT_Y - CURVE });

  // mergeIn: from the branch below up into the main dot. forkFromDot: from the main dot up into the branch.
  const curve =
    row.branch === "mergeIn"
      ? `M${x(1)} ${DOT_Y + CURVE} C${x(1)} ${DOT_Y + CURVE / 2} ${x(0)} ${DOT_Y + CURVE / 2} ${x(0)} ${DOT_Y}`
      : row.branch === "forkFromDot"
        ? `M${x(0)} ${DOT_Y} C${x(0)} ${DOT_Y - CURVE / 2} ${x(1)} ${DOT_Y - CURVE / 2} ${x(1)} ${DOT_Y - CURVE}`
        : null;

  return (
    <span className="wk-rail" aria-hidden="true" style={{ width: RAIL_W }}>
      {lines.map((s, i) => (
        <span key={`m${i}`} className="wk-edge lane-0" style={s} />
      ))}
      {branch.map((s, i) => (
        <span key={`b${i}`} className="wk-edge lane-1" style={s} />
      ))}
      {curve && (
        <svg className="wk-curve lane-1" width={RAIL_W} height={DOT_Y + CURVE + 2}>
          <path d={curve} />
        </svg>
      )}
      <span
        className={`wk-dot lane-${row.lane} ${row.branch === "mergeIn" ? "merge" : ""} ${row.refs?.some((r) => r.kind === "head") ? "head" : ""}`}
        style={{ left: x(row.lane), top: DOT_Y }}
      />
    </span>
  );
}

/** The first jobs start expanded; the rest open with a click. Native <details>, so this needs no client JavaScript. */
const OPEN_BY_DEFAULT = 2;

export default function WorkGraph() {
  return (
    <ol className="wk-log">
      {ROWS.map((r, i) => {
        const hasMore = Boolean(r.more?.length || r.tags?.length);
        return (
          <li key={r.id} className={`wk-commit ${r.minor ? "minor" : ""} lane-${r.lane}`}>
            <Rail row={r} />
            <div className="wk-main">
              <p className="wk-meta">
                <span className="wk-hash">{r.hash}</span>
                {r.refs?.map((ref) => (
                  <span key={ref.label} className={`wk-ref ref-${ref.kind}`}>
                    {ref.kind === "tag" ? `tag: ${ref.label}` : ref.label}
                  </span>
                ))}
                <span className="wk-when">{r.when}</span>
              </p>
              <h3 className="wk-title">
                {r.url ? <a href={r.url}>{r.title}</a> : r.title}
                {r.role && <span className="wk-role">{r.role}</span>}
              </h3>
              <p className="wk-summary">{r.summary}</p>
              {hasMore && (
                <details className="wk-details" open={i < OPEN_BY_DEFAULT}>
                  <summary className="wk-toggle">
                    <span className="wk-closed">{r.more?.length ? `Show ${r.more.length} more` : "Show stack"}</span>
                    <span className="wk-opened">Show less</span>
                  </summary>
                  <div className="wk-more">
                    {r.more && r.more.length > 0 && (
                      <ul>
                        {r.more.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    )}
                    {r.tags && <p className="wk-tags">{r.tags.join("  ")}</p>}
                  </div>
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
