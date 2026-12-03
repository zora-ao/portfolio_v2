import { ImageResponse } from "next/og";

import { profile } from "@/data/profile";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 88px",
          background: "#000000",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#8f8f8f" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#ffffff" }} />
          <span style={{ color: "#ffffff" }}>{profile.availability}</span>
          <span>·</span>
          <span>{profile.location}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 28, fontSize: 40, color: "#8f8f8f" }}>{profile.role}</div>
        </div>

        <div style={{ display: "flex", fontSize: 26, color: "#8f8f8f" }}>
          {profile.url.replace("https://", "")}
        </div>
      </div>
    ),
    size
  );
}
