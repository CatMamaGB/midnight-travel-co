import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Midnight Travel",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#FFFFFF",
    theme_color: "#0B132B",
    icons: [
      {
        src: "/logo-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
