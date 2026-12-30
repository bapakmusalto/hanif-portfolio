import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4f0e8",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 12, height: 12, borderRadius: 99, background: "#ff3700" }} />
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#6f6a60",
            }}
          >
            {`${site.role} / Open to opportunities`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 88,
            lineHeight: 0.98,
            color: "#141414",
            maxWidth: 920,
            letterSpacing: -3,
          }}
        >
          Turning user problems into launched products.
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid rgba(20,20,20,0.15)",
            paddingTop: 24,
          }}
        >
          <div style={{ fontSize: 30, color: "#141414" }}>{site.name}</div>
          <div style={{ fontSize: 22, color: "#6f6a60" }}>{site.url.replace("https://", "")}</div>
        </div>
      </div>
    ),
    size,
  );
}
