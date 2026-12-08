import { ImageResponse } from "next/og";

export const alt = "RMS — The Intelligence Behind Every Great Service";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#090D12",
          backgroundImage:
            "radial-gradient(circle at 82% 20%, rgba(131, 184, 176, 0.20), transparent 45%), radial-gradient(circle at 18% 85%, rgba(214, 198, 176, 0.14), transparent 50%)",
          color: "#EAE5DC",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#83B8B0",
              fontFamily: "monospace",
            }}
          >
            RMS · OPERATING INTELLIGENCE
          </span>
          <span
            style={{
              fontSize: 15,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#A8B8C8",
              fontFamily: "monospace",
            }}
          >
            DIRECT HOSPITALITY PLATFORM
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: 72,
              lineHeight: 1.02,
              fontWeight: 400,
              letterSpacing: "-0.02em",
              color: "#EAE5DC",
            }}
          >
            THE INTELLIGENCE BEHIND EVERY GREAT SERVICE.
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 26,
              lineHeight: 1.4,
              color: "#A8B8C8",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Customer ordering, waiter workflows, KDS, billing, recipe inventory, WhatsApp automation, and executive insight unified in one operating system.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(234, 229, 220, 0.16)",
            paddingTop: "24px",
            fontSize: 16,
            color: "#D6C6B0",
            fontFamily: "monospace",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span>RESTAURANTS · CAFÉS · FOOD TRUCKS · MULTI-OUTLET BRANDS</span>
          <span>DIRECT ADVISORY &amp; GUIDED ONBOARDING</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
