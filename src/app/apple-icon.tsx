import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#5A1228",
          padding: 12,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "3px solid #C5A059",
            borderRadius: 28,
            backgroundColor: "#5A1228",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "Georgia, serif",
              fontSize: 102,
              fontWeight: 700,
              color: "#FAF7F2",
            }}
          >
            <span>T</span>
            <span style={{ color: "#C5A059" }}>.</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
