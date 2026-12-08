import { cx, vars } from "@/lib/css";
import styles from "./WorkGraph.module.css";
import type { BranchSegment, Commit, MainSegment } from "./commits";

const LANE_WIDTH = 22;
const DOT_Y = 30;
const CURVE_HEIGHT = 20;
const RAIL_PADDING = 4;
const RAIL_WIDTH = LANE_WIDTH * 2 + RAIL_PADDING;
const laneX = (lane: number) => lane * LANE_WIDTH + LANE_WIDTH / 2;

export const GEOMETRY = vars({
  "--lane-w": `${LANE_WIDTH}px`,
  "--dot-y": `${DOT_Y}px`,
  "--curve": `${CURVE_HEIGHT}px`,
  "--rail-pad": `${RAIL_PADDING}px`,
});

export const LANE = [styles.lane0, styles.lane1];
export const REF: Record<"head" | "tag" | "branch", string | undefined> = {
  head: styles.refHead,
  tag: styles.refTag,
  branch: styles.refBranch,
};

const MAIN_EDGE: Record<MainSegment, string | undefined> = {
  full: styles.edgeFull,
  fromDot: styles.edgeFromDot,
  toDot: styles.edgeToDot,
};
const BRANCH_EDGE: Record<BranchSegment, string | null | undefined> = {
  none: null,
  full: styles.edgeFull,
  mergeIn: styles.edgeMergeIn,
  forkFromDot: styles.edgeFork,
};

export function Rail({ commit }: { commit: Commit }) {
  const branch = BRANCH_EDGE[commit.branch];

  const curve =
    commit.branch === "mergeIn"
      ? `M${laneX(1)} ${DOT_Y + CURVE_HEIGHT} C${laneX(1)} ${DOT_Y + CURVE_HEIGHT / 2} ${laneX(0)} ${DOT_Y + CURVE_HEIGHT / 2} ${laneX(0)} ${DOT_Y}`
      : commit.branch === "forkFromDot"
        ? `M${laneX(0)} ${DOT_Y} C${laneX(0)} ${DOT_Y - CURVE_HEIGHT / 2} ${laneX(1)} ${DOT_Y - CURVE_HEIGHT / 2} ${laneX(1)} ${DOT_Y - CURVE_HEIGHT}`
        : null;

  return (
    <span className={styles.rail} aria-hidden="true">
      <span className={cx(styles.edge, styles.lane0, MAIN_EDGE[commit.main])} />
      {branch && <span className={cx(styles.edge, styles.lane1, branch)} />}
      {curve && (
        <svg className={cx(styles.curve, styles.lane1)} width={RAIL_WIDTH} height={DOT_Y + CURVE_HEIGHT + 2}>
          <path d={curve} />
        </svg>
      )}
      <span
        className={cx(
          styles.dot,
          LANE[commit.lane],
          commit.branch === "mergeIn" && styles.merge,
          commit.refs?.some((ref) => ref.kind === "head") && styles.head,
        )}
      />
    </span>
  );
}
