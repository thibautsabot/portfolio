import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content";
import { theme } from "@/lib/theme";

export const ogSize = { width: 1200, height: 630 };

const portrait = `data:image/jpeg;base64,${fs.readFileSync(path.join(process.cwd(), "public/portrait.jpg")).toString("base64")}`;

// Satori, which renders this image, only understands inline styles: the card's measurements live here, once.
const card = {
  padding: "72px 80px",
  maxText: 700,
  portrait: 300,
  kicker: 30,
  name: 28,
  title: { long: 64, short: 96 },
  longTitle: 22, // characters from which the smaller size is used
  gap: { title: 20, name: 32 },
};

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
          padding: card.padding,
          background: theme.dark.bg,
          color: theme.dark.ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: card.maxText }}>
          <div style={{ fontSize: card.kicker, color: theme.dark.muted }}>{kicker}</div>
          <div
            style={{
              fontSize: title.length > card.longTitle ? card.title.long : card.title.short,
              fontWeight: 700,
              lineHeight: 1.05,
              marginTop: card.gap.title,
              letterSpacing: -2,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: card.name, color: theme.dark.muted, marginTop: card.gap.name }}>{profile.name}</div>
        </div>
        {/* oxlint-disable-next-line next/no-img-element */}
        <img src={portrait} alt="" width={card.portrait} height={card.portrait} style={{ borderRadius: card.portrait / 2, objectFit: "cover" }} />
      </div>
    ),
    ogSize,
  );
}
