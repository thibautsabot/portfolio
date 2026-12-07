import Hero from "@/components/Hero";
import Vitals from "@/components/Vitals";
import Console from "@/components/home/Console";
import ContactLinks from "@/components/ContactLinks";
import PostList from "@/components/PostList";
import ProjectsHex from "@/components/home/ProjectsHex";
import WorkGraph from "@/components/home/WorkGraph";
import { about, mergedPrCounts, profile, projects } from "@/content";
import { getAddonStats, type AddonStats } from "@/lib/amo";
import { getPosts } from "@/lib/posts";
import { jsonLd, siteUrl } from "@/lib/site";

// One chip per upstream repo, linking to the merged PRs there.
function upstream() {
  return mergedPrCounts().map(({ repo, count }) => ({
    repo,
    count,
    href: `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3Athibautsabot`,
  }));
}

export default async function Home() {
  const posts = getPosts();
  // Live add-on stats, keyed by project name.
  const addons: Record<string, AddonStats> = {};
  await Promise.all(
    projects.map(async (p) => {
      const stats = p.firefoxAddon ? await getAddonStats(p.firefoxAddon) : null;
      if (stats) addons[p.name] = stats;
    }),
  );
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: siteUrl.toString(),
    image: new URL("/portrait.jpg", siteUrl).toString(),
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    worksFor: { "@type": "Organization", name: profile.current.company, url: profile.current.url },
    alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
    sameAs: Object.values(profile.links),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
      <Hero />

      <main id="main" className="sections">
        <section aria-labelledby="about-h" className="block">
          <h2 id="about-h">About</h2>
          <div className="prose">
            {about.slice(0, 2).map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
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
              <span className="tool-stat">since 2013</span>
            </div>
            <div className="git-body">
              <WorkGraph />
            </div>
          </div>
        </section>

        <section aria-labelledby="projects-h" className="block" id="projects">
          <h2 id="projects-h">Projects</h2>
          <ProjectsHex addons={addons} />
          <div className="upstream">
            <h3>Merged upstream</h3>
            <p>Fixes I sent to the tools I use every day.</p>
            <ul>
              {upstream().map((u) => (
                <li key={u.repo}>
                  <a href={u.href}>
                    {u.repo}
                    {u.count > 1 && <span className="upstream-count">{u.count} PRs</span>}
                  </a>
                </li>
              ))}
            </ul>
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
