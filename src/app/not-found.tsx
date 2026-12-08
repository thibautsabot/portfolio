import type { Metadata } from "next";
import Link from "next/link";
import tool from "@/components/toolWindow.module.css";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

// Next.js uses this page for every URL that does not exist, with a 404 status.
export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <div className={tool.window}>
        <div className={tool.bar}>
          <span className={tool.title}>Network</span>
          <span className={tool.file}>1 request</span>
        </div>
        <div className={styles.request}>
          <span className={styles.status}>404</span>
          <span className={styles.method}>GET</span>
          <span className={styles.file}>this-page.html</span>
        </div>
        <div className={styles.body}>
          <h1>Not found</h1>
          <p>This page does not exist, or not any more.</p>

          <Link href="/">Go back to the home page</Link>
        </div>
      </div>
    </main>
  );
}
