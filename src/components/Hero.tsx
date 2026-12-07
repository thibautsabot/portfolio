import Image from "next/image";
import ContactLinks from "@/components/ContactLinks";
import NetworkPanel from "@/components/NetworkPanel";
import { profile } from "@/content";

export default function Hero() {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="viewport">
        <div className="viewport-text">
          <p className="kicker">
            {profile.role} at <a href={profile.current.url}>{profile.current.company}</a>, {profile.location}
          </p>
          <div className="name-row">
            <h1 className="name">
              {profile.name.split(" ").map((part) => (
                <span key={part}>{part}</span>
              ))}
            </h1>
            <div className="face">
              <Image
                src="/portrait.jpg"
                alt={`Portrait of ${profile.name}`}
                width={320}
                height={320}
                sizes="180px"
                priority
              />
            </div>
          </div>
          <div className="pitch">
            <p>{profile.pitch}</p>
            <ContactLinks />
          </div>
        </div>
      </div>

      <NetworkPanel />
    </section>
  );
}
