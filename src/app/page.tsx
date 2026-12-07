import Hero from "@/components/Hero";
import Vitals from "@/components/Vitals";
import Console from "@/components/home/Console";
import ContactLinks from "@/components/ContactLinks";
import UpstreamLinks from "@/components/UpstreamLinks";
import PostList from "@/components/PostList";
import ProjectsHex from "@/components/home/ProjectsHex";
import WorkGraph from "@/components/home/WorkGraph";
import { about, mergedPullRequestsByRepo, profile, projects } from "@/content";
import { getGithubStarCount } from "@/lib/github-stars";
import { getFirefoxAddonStats, type FirefoxAddonStats } from "@/lib/firefox-addon";
import { getPosts } from "@/lib/posts";

/** One chip per upstream repository, linking to my merged pull requests there. */
const upstreamChips = Object.entries(mergedPullRequestsByRepo).map(([repo, mergedPullRequests]) => ({
  repo,
  mergedPullRequests,
  href: `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${profile.githubUsername}`,
}));

export default async function Home() {
  const posts = getPosts();
  // Live numbers, keyed by project name. Each one is cached for a day.
  const addonStatsByProject: Record<string, FirefoxAddonStats> = {};
  const starCountByProject: Record<string, number> = {};
  await Promise.all(
    projects.map(async (project) => {
      const addonStats = project.firefoxAddon ? await getFirefoxAddonStats(project.firefoxAddon) : null;
      if (addonStats) addonStatsByProject[project.name] = addonStats;

      // Only the projects with a fallback count show stars. If GitHub cannot be reached, that count is shown.
      if (project.stars !== undefined)
        starCountByProject[project.name] = (await getGithubStarCount(project.url)) ?? project.stars;
    }),
  );
  return (
    <>
      <Hero />

      <main id="main" className="sections">
        <section aria-labelledby="about-h" className="block">
          <h2 id="about-h">About</h2>
          <div className="prose">
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className="facts">
              <li>
                {profile.education.degree}, {profile.education.school}
              </li>
              <li>Certified in {profile.certification}</li>
              <li>{profile.languages.join(", ")}</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="work-h" className="block" id="work">
          <h2 id="work-h">Work</h2>
          <div className="tool git-tool">
            <div className="tool-bar">
              <span className="tool-title">Git</span>
              <span className="tool-file">git log --graph main</span>
              <span className="tool-stat">since {profile.buildingSince}</span>
            </div>
            <div className="git-body">
              <WorkGraph />
            </div>
          </div>
        </section>

        <section aria-labelledby="projects-h" className="block" id="projects">
          <h2 id="projects-h">Projects</h2>
          <ProjectsHex addonStatsByProject={addonStatsByProject} starCountByProject={starCountByProject} />
          <div className="upstream">
            <h3>Merged upstream</h3>
            <p>Fixes I sent to the tools I use every day.</p>
            <UpstreamLinks chips={upstreamChips} />
          </div>
        </section>

        <section aria-labelledby="writing-h" className="block" id="writing">
          <h2 id="writing-h">Writing</h2>
          <PostList posts={posts} />
        </section>

        <section aria-labelledby="likes-h" className="block" id="likes">
          <h2 id="likes-h">Things I like</h2>
          <div className="contact-body">
            <Console />
          </div>
        </section>

        <section aria-labelledby="contact-h" className="block contact" id="contact">
          <h2 id="contact-h">Say hello</h2>
          <div className="hello">
            <p>Hiring, building something hard on the web, or want to talk web performance?</p>
            <ContactLinks />
          </div>
        </section>
      </main>

      <footer className="footer">
        <Vitals />
      </footer>
    </>
  );
}
