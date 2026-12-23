import { ImageResponse } from "next/og";

export const alt = "TROVELLA — Everyday Fine Jewellery";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF7F2",
          padding: 36,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            border: "3px solid #5A1228",
            padding: "48px 64px",
            backgroundColor: "#FAF7F2",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 18,
              letterSpacing: 6,
              color: "#C5A059",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            <span>18K GOLD-PLATED</span>
            <span style={{ color: "#5A1228" }}>•</span>
            <span>316L STAINLESS STEEL</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontFamily: "Georgia, serif",
                fontSize: 104,
                fontWeight: 700,
                letterSpacing: 18,
                color: "#1C1815",
              }}
            >
              <span>TROVELLA</span>
              <span style={{ color: "#5A1228" }}>.</span>
            </div>

            <div
              style={{
                width: 140,
                height: 2,
                backgroundColor: "#C5A059",
                display: "flex",
              }}
            />

            <div
              style={{
                display: "flex",
                fontSize: 28,
                letterSpacing: 9,
                fontWeight: 700,
                color: "#C5A059",
                textTransform: "uppercase",
              }}
            >
              ANTI-TARNISH FASHION JEWELLERY
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "14px 32px",
              borderRadius: 999,
              backgroundColor: "#5A1228",
              color: "#FAF7F2",
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: 2,
            }}
          >
            <span>Waterproof Everyday Accessories</span>
            <span style={{ color: "#C5A059" }}>•</span>
            <span>Pan-India Delivery</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
