import { career, profile, type Role } from "@/content";
import { vars } from "@/lib/css";

/**
 * Career as a readable `git log --graph`: main is the job history, EdenBeat is a branch that forks and merges back.
 * Each row shows company, role, dates and a summary up front; the rest is one click away.
 */

type MainLineSegment = "full" | "fromDot" | "toDot";
type BranchLineSegment = "none" | "full" | "mergeIn" | "forkFromDot";
type Commit = {
  id: string;
  lane: 0 | 1;
  main: MainLineSegment;
  branch: BranchLineSegment;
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

const { qonto, leboncoinLead, leboncoinDeveloper, matters, edenbeat, grandLyon } = career;

/** A job as the fields of a commit: the first point is the summary, the others are shown on demand. */
const commitOfJob = (job: Role) => ({
  title: job.company,
  role: job.title,
  when: job.period,
  summary: job.points[0],
  more: job.points.slice(1),
  tags: job.tags,
  url: job.url,
});

const COMMITS: Commit[] = [
  {
    id: "qonto",
    lane: 0,
    main: "fromDot",
    branch: "none",
    hash: "9f6ad3c",
    refs: [{ kind: "head", label: "HEAD → main" }],
    ...commitOfJob(qonto),
  },
  {
    id: "lead",
    lane: 0,
    main: "full",
    branch: "none",
    hash: "c1e1853",
    refs: [{ kind: "tag", label: "lead" }],
    ...commitOfJob(leboncoinLead),
  },
  { id: "dev", lane: 0, main: "full", branch: "none", hash: "fd5f8af", ...commitOfJob(leboncoinDeveloper) },
  {
    id: "epitech",
    lane: 0,
    main: "full",
    branch: "mergeIn",
    hash: "c714adc",
    refs: [
      { kind: "branch", label: "epitech" },
      { kind: "tag", label: "masters-degree" },
    ],
    title: profile.education.school,
    role: profile.education.degree,
    when: "2012 – 2017",
    summary: "Studied in parallel with my first jobs and co-founding EdenBeat, then merged it all back into main.",
  },
  { id: "matters", lane: 0, main: "full", branch: "full", hash: "5c293d4", ...commitOfJob(matters) },
  {
    id: "edenbeat",
    lane: 0,
    main: "full",
    branch: "full",
    hash: "e7a99c6",
    ...commitOfJob(edenbeat),
    role: "Co-founder, developer",
  },
  {
    id: "lyon",
    lane: 0,
    main: "full",
    branch: "full",
    hash: "8f39c93",
    refs: [{ kind: "tag", label: "first-job" }],
    ...commitOfJob(grandLyon),
  },
  {
    id: "init",
    lane: 0,
    main: "toDot",
    branch: "forkFromDot",
    hash: "778f72d",
    title: "Initial commit",
    when: "2012",
    summary: `Enrolled at ${profile.education.school} and branched off to study.`,
    minor: true,
  },
];

// The graph's geometry, in px. The curve is an SVG path, so it needs the numbers; they are also handed to the
// stylesheet (see GEOMETRY), which places the lines and dots from them.
const LANE_WIDTH = 22;
const DOT_Y = 30; // from the top of a commit
const CURVE_HEIGHT = 20;
const RAIL_PADDING = 4;
const RAIL_WIDTH = LANE_WIDTH * 2 + RAIL_PADDING;
const laneCenterX = (lane: number) => lane * LANE_WIDTH + LANE_WIDTH / 2;

const GEOMETRY = vars({
  "--lane-w": `${LANE_WIDTH}px`,
  "--dot-y": `${DOT_Y}px`,
  "--curve": `${CURVE_HEIGHT}px`,
  "--rail-pad": `${RAIL_PADDING}px`,
});

const MAIN_EDGE: Record<MainLineSegment, string> = {
  full: "edge-full",
  fromDot: "edge-from-dot",
  toDot: "edge-to-dot",
};
const BRANCH_EDGE: Record<BranchLineSegment, string | null> = {
  none: null,
  full: "edge-full",
  mergeIn: "edge-merge-in",
  forkFromDot: "edge-fork",
};

function Rail({ commit }: { commit: Commit }) {
  const branch = BRANCH_EDGE[commit.branch];

  // mergeIn: from the branch below up into the main dot. forkFromDot: from the main dot up into the branch.
  const curve =
    commit.branch === "mergeIn"
      ? `M${laneCenterX(1)} ${DOT_Y + CURVE_HEIGHT} C${laneCenterX(1)} ${DOT_Y + CURVE_HEIGHT / 2} ${laneCenterX(0)} ${DOT_Y + CURVE_HEIGHT / 2} ${laneCenterX(0)} ${DOT_Y}`
      : commit.branch === "forkFromDot"
        ? `M${laneCenterX(0)} ${DOT_Y} C${laneCenterX(0)} ${DOT_Y - CURVE_HEIGHT / 2} ${laneCenterX(1)} ${DOT_Y - CURVE_HEIGHT / 2} ${laneCenterX(1)} ${DOT_Y - CURVE_HEIGHT}`
        : null;

  return (
    <span className="wk-rail" aria-hidden="true">
      <span className={`wk-edge lane-0 ${MAIN_EDGE[commit.main]}`} />
      {branch && <span className={`wk-edge lane-1 ${branch}`} />}
      {curve && (
        <svg className="wk-curve lane-1" width={RAIL_WIDTH} height={DOT_Y + CURVE_HEIGHT + 2}>
          <path d={curve} />
        </svg>
      )}
      <span
        className={`wk-dot lane-${commit.lane} ${commit.branch === "mergeIn" ? "merge" : ""} ${commit.refs?.some((ref) => ref.kind === "head") ? "head" : ""}`}
      />
    </span>
  );
}

/** The first jobs start expanded; the rest open with a click. Native <details>, so this needs no client JavaScript. */
const COMMITS_OPEN_BY_DEFAULT = 2;

export default function WorkGraph() {
  return (
    <ol className="wk-log" style={GEOMETRY}>
      {COMMITS.map((commit, commitIndex) => {
        const hasMore = Boolean(commit.more?.length || commit.tags?.length);
        return (
          <li key={commit.id} className={`wk-commit ${commit.minor ? "minor" : ""} lane-${commit.lane}`}>
            <Rail commit={commit} />
            <div className="wk-main">
              <p className="wk-meta">
                <span className="wk-hash">{commit.hash}</span>
                {commit.refs?.map((ref) => (
                  <span key={ref.label} className={`wk-ref ref-${ref.kind}`}>
                    {ref.kind === "tag" ? `tag: ${ref.label}` : ref.label}
                  </span>
                ))}
                <span className="wk-when">{commit.when}</span>
              </p>
              <h3 className="wk-title">
                {commit.url ? <a href={commit.url}>{commit.title}</a> : commit.title}
                {commit.role && <span className="wk-role">{commit.role}</span>}
              </h3>
              <p className="wk-summary">{commit.summary}</p>
              {hasMore && (
                <details className="wk-details" open={commitIndex < COMMITS_OPEN_BY_DEFAULT}>
                  <summary className="wk-toggle">
                    <span className="wk-closed">
                      {commit.more?.length ? `Show ${commit.more.length} more` : "Show stack"}
                    </span>
                    <span className="wk-opened">Show less</span>
                  </summary>
                  <div className="wk-more">
                    {commit.more && commit.more.length > 0 && (
                      <ul>
                        {commit.more.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    )}
                    {commit.tags && <p className="wk-tags">{commit.tags.join("  ")}</p>}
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
