import { profile } from "@/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = `${profile.name}, ${profile.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: profile.name, kicker: `${profile.role} at ${profile.current.company}` });
}
