import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content";

export const ogSize = { width: 1200, height: 630 };

const portrait = `data:image/jpeg;base64,${fs.readFileSync(path.join(process.cwd(), "public/portrait.jpg")).toString("base64")}`;

/** The 1200x630 share card: dark, with the portrait and either the site intro or a post title. */
export function ogImage({ title, kicker }: { title: string; kicker: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#15181e",
          color: "#f3f5f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ fontSize: 30, color: "#9aa4b5" }}>{kicker}</div>
          <div style={{ fontSize: title.length > 22 ? 64 : 96, fontWeight: 700, lineHeight: 1.05, marginTop: 20, letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, color: "#9aa4b5", marginTop: 32 }}>{profile.name}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portrait} alt="" width={300} height={300} style={{ borderRadius: 150, objectFit: "cover" }} />
      </div>
    ),
    ogSize,
  );
}
