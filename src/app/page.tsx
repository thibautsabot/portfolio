import type { Metadata } from "next";
import Image from "next/image";
import { Hero } from "@/components/Hero";
import { Vitals } from "@/components/Vitals";
import { Console } from "@/components/home/Console";
import { ContactLinks } from "@/components/ContactLinks";
import { UpstreamLinks } from "@/components/UpstreamLinks";
import { PostList } from "@/components/PostList";
import { ProjectsHex } from "@/components/home/ProjectsHex";
import { WorkGraph } from "@/components/home/WorkGraph";
import { about, community, githubOwnersWithLogo, mergedPullRequestsByRepo, profile, projects } from "@/content";
import { getGithubStarCount } from "@/lib/github-stars";
import { getFirefoxAddonStats, type FirefoxAddonStats } from "@/lib/firefox-addon";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };
import { cx } from "@/lib/css";
import styles from "./page.module.css";

/** The avatar of a GitHub owner, if public/logos/github has one. */
const logoOfOwner = (owner: string) => (githubOwnersWithLogo.has(owner) ? `/logos/github/${owner}.png` : undefined);

const chips = [
  {
    name: "Next.js answered discussions",
    detail: "100+",
    href: `https://github.com/vercel/next.js/discussions?discussions_q=answered-by%3A${profile.githubUsername}`,
    logo: logoOfOwner("vercel"),
  },
  ...Object.entries(mergedPullRequestsByRepo).map(([repo, count]) => ({
    name: repo,
    detail: count > 1 ? `${count} PRs` : undefined,
    href: `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${profile.githubUsername}`,
    logo: logoOfOwner(repo.split("/")[0] ?? ""),
  })),
];

export default async function Home() {
  const posts = getPosts();
  const addonStats: Record<string, FirefoxAddonStats> = {};
  const stars: Record<string, number> = {};
  await Promise.all(
    projects.map(async (project) => {
      const stats = project.firefoxAddon ? await getFirefoxAddonStats(project.firefoxAddon) : null;
      if (stats) addonStats[project.name] = stats;

      if (project.stars !== undefined) stars[project.name] = (await getGithubStarCount(project.url)) ?? project.stars;
    }),
  );
  return (
    <>
      <Hero />

      <main id="main" className={styles.sections}>
        <section aria-labelledby="about-h" className={styles.block}>
          <h2 id="about-h">About</h2>
          <div className={styles.prose}>
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className={styles.facts}>
              <li>
                {profile.education.degree}, {profile.education.school}
              </li>
              <li>Certified in {profile.certification}</li>
              <li>{profile.languages.join(", ")}</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="work-h" className={styles.block} id="work">
          <h2 id="work-h">Work</h2>
          <WorkGraph />
          <ul className={styles.community}>
            {community.map(({ logo, text, link }) => (
              <li key={text}>
                <Image className={styles.communityLogo} src={logo} alt="" width={48} height={48} unoptimized />
                <span>
                  {text}
                  <br />
                  {link && (
                    <>
                      {" "}
                      <a href={link.url}>{link.text}</a>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="projects-h" className={styles.block} id="projects">
          <h2 id="projects-h">Projects</h2>
          <ProjectsHex addonStats={addonStats} stars={stars} />
          <UpstreamLinks chips={chips} />
        </section>

        <section
          aria-labelledby="writing-h"
          className={cx(styles.block, styles.textFirst, styles.writing)}
          id="writing"
        >
          <h2 id="writing-h">Writing</h2>
          <PostList posts={posts} />
        </section>

        <section aria-labelledby="likes-h" className={cx(styles.block, styles.likes)} id="likes">
          <h2 id="likes-h">Things I like</h2>
          <div className={styles.consoleColumn}>
            <Console />
          </div>
        </section>

        <section
          aria-labelledby="contact-h"
          className={cx(styles.block, styles.textFirst, styles.contact)}
          id="contact"
        >
          <h2 id="contact-h">Say hello</h2>
          <div className={styles.hello}>
            <p>Hiring, building something complex on the web, or want to talk web performance? Reach out by:</p>
            <ContactLinks />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Vitals />
      </footer>
    </>
  );
}
