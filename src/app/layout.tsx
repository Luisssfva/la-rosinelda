import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-open-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "La Rosinelda | Heladería, cafetería y frutería",
    template: "%s | La Rosinelda",
  },
  description:
    "La Rosinelda: heladería, cafetería y frutería en Ibarra, Imbabura, Ecuador.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={openSans.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}