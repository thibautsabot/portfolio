import Link from "next/link";
import Trace from "@/components/Trace";
import Vitals from "@/components/Vitals";
import Console from "@/components/home/Console";
import ContactLinks from "@/components/ContactLinks";
import ProjectsHex from "@/components/home/ProjectsHex";
import WorkGraph from "@/components/home/WorkGraph";
import InView from "@/components/home/InView";
import { about, mergedPrCounts, profile } from "@/content";
import { getPosts } from "@/lib/posts";

// One chip per upstream repo, linking to the merged PRs there.
function upstream() {
  return mergedPrCounts().map(({ repo, count }) => ({
    repo,
    count,
    href: `https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3Athibautsabot`,
  }));
}

export default function Home() {
  const posts = getPosts();

  return (
    <>
      <Trace />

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
          <InView className="tool git-tool">
            <div className="tool-bar">
              <span className="tool-title">Git</span>
              <span className="tool-file">git log --graph main</span>
              <span className="tool-stat">since 2013</span>
            </div>
            <div className="git-body">
              <WorkGraph />
            </div>
          </InView>
        </section>

        <section aria-labelledby="projects-h" className="block" id="projects">
          <h2 id="projects-h">Projects</h2>
          <ProjectsHex />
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
          <ul className="posts">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="post-meta">{p.minutes} min read</span>
                </Link>
              </li>
            ))}
          </ul>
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
            <p>Hiring, building something hard on the web, or want to talk Next.js?</p>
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
