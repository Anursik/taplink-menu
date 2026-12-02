import type { Metadata, Viewport } from "next";
import { Inter, Lora, Unbounded } from "next/font/google";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-lora", display: "swap" });
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-unbounded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TAPLINK MENU — Your Menu. Always Online.",
  description:
    "Современное цифровое меню для кафе и ресторанов Казахстана. QR и NFC, панель управления, онлайн-заказы и индивидуальный дизайн.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon.svg` },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${inter.variable} ${lora.variable} ${unbounded.variable}`}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
