import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 112,
          border: "20px solid #EFBEB7",
          fontSize: 320,
          lineHeight: 1,
          paddingBottom: 40,
        }}
      >
        ☾
      </div>
    ),
    size
  );
}
