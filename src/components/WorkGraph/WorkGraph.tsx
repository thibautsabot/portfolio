import Image from "next/image";
import { profile } from "@/content";
import { COMMITS } from "./commits";
import { GEOMETRY, LANE, REF, Rail } from "./Rail";
import { RevealOnScroll } from "./RevealOnScroll";
import { cx } from "@/lib/css";
import styles from "./WorkGraph.module.css";
import tool from "@/components/toolWindow.module.css";

function CompanyLogo({ name, logo }: { name: string; logo?: string }) {
  if (logo) return <Image className={styles.logo} src={logo} alt="" width={80} height={80} unoptimized />;

  const words = name.split(/\s+/);
  const initials =
    words.length > 1
      ? words
          .slice(0, 2)
          .map((word) => word.charAt(0).toUpperCase())
          .join("")
      : name.charAt(0).toUpperCase() + name.charAt(1).toLowerCase();
  return (
    <span className={cx(styles.logo, styles.initials)} aria-hidden="true">
      {initials}
    </span>
  );
}

const OPEN_BY_DEFAULT = 2;
const todayYear = new Date().getFullYear();

export function WorkGraph() {
  return (
    <div className={tool.window}>
      <div className={tool.bar}>
        <span className={tool.title}>Git</span>
        <span className={tool.file}>git log --graph main</span>
        <span className={tool.stat}>since {todayYear - profile.buildingSince} years ago</span>
      </div>
      <div className={styles.body}>
        <RevealOnScroll className={styles.log} style={GEOMETRY}>
          {COMMITS.map((commit, index) => {
            const hasMore = Boolean(commit.more?.length || commit.tags?.length);
            return (
              <li key={commit.id} className={cx(styles.commit, commit.minor && styles.minor, LANE[commit.lane])}>
                <Rail commit={commit} />
                <div className={styles.main}>
                  <p className={styles.meta}>
                    <span className={styles.hash}>{commit.hash}</span>
                    {commit.refs?.map((ref) => (
                      <span key={ref.label} className={cx(styles.ref, REF[ref.kind])}>
                        {ref.kind === "tag" ? `tag: ${ref.label}` : ref.label}
                      </span>
                    ))}
                    <span className={styles.when}>{commit.when}</span>
                  </p>
                  <div className={styles.heading}>
                    {!commit.minor && <CompanyLogo name={commit.title} logo={commit.logo} />}
                    <h3 className={styles.title}>
                      {commit.url ? <a href={commit.url}>{commit.title}</a> : commit.title}
                      {commit.role && <span className={styles.role}>{commit.role}</span>}
                    </h3>
                  </div>
                  <p className={styles.summary}>{commit.summary}</p>
                  {hasMore && (
                    <details className={styles.details} open={index < OPEN_BY_DEFAULT}>
                      <summary className={styles.toggle}>
                        <span className={styles.closed}>
                          {commit.more?.length ? `Show ${commit.more.length} more` : "Show stack"}
                        </span>
                        <span className={styles.opened}>Show less</span>
                      </summary>
                      <div className={styles.more}>
                        {commit.more && commit.more.length > 0 && (
                          <ul>
                            {commit.more.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        )}
                        {commit.tags && (
                          <ul className={styles.tags}>
                            {commit.tags.map((tag) => (
                              <li key={tag}>{tag.replace(/\s+/g, "-")}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </details>
                  )}
                </div>
              </li>
            );
          })}
        </RevealOnScroll>
      </div>
    </div>
  );
}
