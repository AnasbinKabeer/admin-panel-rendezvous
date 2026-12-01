import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/admin",
        name: "Rendezvous Admin",
        short_name: "Rend Admin",
        description: "Rendezvous 2026 Management Dashboard",
        start_url: "/admin",
        scope: "/",
        display: "standalone",
        orientation: "portrait-primary",
        background_color: "#f7f8fa",
        theme_color: "#075b4e",
        icons: [
            { src: "/512X512LOGO.jpeg", sizes: "512x512", type: "image/jpeg", purpose: "any" },
        ],
    };
}
