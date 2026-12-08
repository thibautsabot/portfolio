import Image from "next/image";
import { ContactLinks } from "@/components/ContactLinks/ContactLinks";
import { NetworkPanel } from "./NetworkPanel";
import { profile } from "@/content";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-label="Introduction">
      <div className={styles.viewport}>
        <div>
          <div className={styles.nameRow}>
            <h1 className={styles.name}>
              {profile.name.split(" ").map((part) => (
                <span key={part}>{part}</span>
              ))}
            </h1>
            <div className={styles.face}>
              <Image
                src="/portrait.jpg"
                alt={`Portrait of ${profile.name}`}
                width={320}
                height={320}
                sizes="180px"
                preload
              />
            </div>
          </div>
          <p className={styles.kicker}>
            {profile.role} at <a href={profile.current.url}>{profile.current.company}</a>, {profile.location}
          </p>
          <div className={styles.pitch}>
            <p>{profile.pitch}</p>
            <ContactLinks />
          </div>
        </div>
      </div>

      <NetworkPanel />
    </section>
  );
}
