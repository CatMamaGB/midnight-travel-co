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
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#0B132B",
          color: "#EFBEB7",
          borderRadius: 40,
          border: "7px solid #EFBEB7",
          fontSize: 112,
          lineHeight: 1,
          paddingBottom: 14,
        }}
      >
        ☾
      </div>
    ),
    size
  );
}
