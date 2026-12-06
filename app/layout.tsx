
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Granos Nobles",
  description: "Tienda de café y plataforma de administración de Granos Nobles",


  manifest: "/manifest.json",

 icons: {
  icon: "/logo-granos-nobles.png",
  apple: "/logo-granos-nobles.png",
},

  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Granos Nobles",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1c1714",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
