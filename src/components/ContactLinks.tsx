import { profile } from "@/content";
import { PrintButton } from "./PrintButton";
import styles from "./ContactLinks.module.css";

export function ContactLinks() {
  return (
    <ul className={styles.links}>
      <li>
        <a href={profile.links.github} data-print={profile.links.github.replace("https://", "")}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
            />
          </svg>
          GitHub
        </a>
      </li>
      <li>
        <a
          href={profile.links.linkedin}
          data-print={profile.links.linkedin.replace("https://www.", "").replace(/\/$/, "")}
        >
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M14.82 0H1.18A1.17 1.17 0 0 0 0 1.16v13.68A1.17 1.17 0 0 0 1.18 16h13.64A1.17 1.17 0 0 0 16 14.84V1.16A1.17 1.17 0 0 0 14.82 0ZM4.74 13.63H2.37V6h2.37ZM3.56 4.96a1.37 1.37 0 1 1 1.37-1.37 1.37 1.37 0 0 1-1.37 1.37Zm10.07 8.67h-2.37V9.92c0-.89-.02-2.03-1.24-2.03-1.24 0-1.43.97-1.43 1.97v3.77H6.22V6h2.27v1.04h.03a2.5 2.5 0 0 1 2.25-1.23c2.4 0 2.85 1.58 2.85 3.64Z"
            />
          </svg>
          LinkedIn
        </a>
      </li>
      <li>
        <a href={`mailto:${profile.email}`} data-print={profile.email}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25v-8.5C0 2.784.784 2 1.75 2ZM1.5 12.251c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V5.809L8.38 9.397a.75.75 0 0 1-.76 0L1.5 5.809v6.442Zm13-8.181v-.32a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v.32L8 7.88Z"
            />
          </svg>
          Email
        </a>
      </li>
      <li className={styles.print}>
        <PrintButton>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M5 1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75V4h1.25c.966 0 1.75.784 1.75 1.75v3.5A1.75 1.75 0 0 1 12.25 11H11v3.25A1.75 1.75 0 0 1 9.25 16h-2.5A1.75 1.75 0 0 1 5 14.25V11H3.75A1.75 1.75 0 0 1 2 9.25v-3.5C2 4.784 2.784 4 3.75 4H5V1.75ZM6.5 4h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25V4Zm-2.75 1.5a.25.25 0 0 0-.25.25v3.5c0 .138.112.25.25.25H5V9h6v.5h1.25a.25.25 0 0 0 .25-.25v-3.5a.25.25 0 0 0-.25-.25H3.75ZM6.5 10.5v3.75c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25V10.5h-3Z"
            />
          </svg>
          Print CV
        </PrintButton>
      </li>
    </ul>
  );
}
