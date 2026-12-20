import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Preisotter",
    short_name: "Preisotter",
    description:
      "Erst den Otter fragen. Taxi-, Sprit- und Alltagspreise in deiner Stadt prüfen / Ask the otter first. Check taxi, fuel and everyday prices in your city",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#0C8A63",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
