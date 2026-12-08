import { profile } from "@/content";
import { GithubIcon, LinkedinIcon, MailIcon, PrintIcon } from "@/components/Icons";
import { PrintButton } from "./PrintButton";
import styles from "./ContactLinks.module.css";

export function ContactLinks() {
  return (
    <ul className={styles.links}>
      <li>
        <a href={profile.links.github} data-print={profile.links.github.replace("https://", "")}>
          <GithubIcon />
          GitHub
        </a>
      </li>
      <li>
        <a
          href={profile.links.linkedin}
          data-print={profile.links.linkedin.replace("https://www.", "").replace(/\/$/, "")}
        >
          <LinkedinIcon />
          LinkedIn
        </a>
      </li>
      <li>
        <a href={`mailto:${profile.email}`} data-print={profile.email}>
          <MailIcon />
          Email
        </a>
      </li>
      <li className={styles.print}>
        <PrintButton>
          <PrintIcon />
          Print CV
        </PrintButton>
      </li>
    </ul>
  );
}
