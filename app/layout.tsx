import type { Metadata, Viewport } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Rendezvous Admin",
  description: "Rendezvous 2026 Management Dashboard",
  applicationName: "Rendezvous Admin",
  appleWebApp: { capable: true, title: "Rendezvous Admin", statusBarStyle: "default" },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/512X512LOGO.jpeg", apple: "/512X512LOGO.jpeg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#075b4e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  return (
    <html lang="en">
      <body>

        {children}

      </body>
    </html>
  );
}
